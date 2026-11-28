import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import makeWASocket, { DisconnectReason, fetchLatestBaileysVersion, useMultiFileAuthState } from '@whiskeysockets/baileys';
import * as QRCode from 'qrcode';
import pino from 'pino';

type Turno = { rol: 'usuario' | 'agente'; texto: string };
type Estado = 'apagado' | 'esperando' | 'conectado';

@Injectable()
export class WppService implements OnModuleDestroy {
  private log = new Logger('WhatsApp');
  private sock: ReturnType<typeof makeWASocket> | null = null;
  private qr: string | null = null;
  private estado: Estado = 'apagado';
  private numero: string | null = null;
  private charlas = new Map<string, Turno[]>();
  private dir = join(process.cwd(), 'wpp-sesion.local');
  private archivo = join(process.cwd(), 'wpp.local.json');

  constructor() {
    if (existsSync(join(this.dir, 'creds.json'))) this.conectar().catch((e) => this.log.warn(e.message));
  }

  onModuleDestroy() {
    this.sock?.end(undefined);
  }

  private permitidos(): string[] {
    try { return JSON.parse(readFileSync(this.archivo, 'utf8')).permitidos ?? []; } catch { return []; }
  }

  private guardar(lista: string[]) {
    writeFileSync(this.archivo, JSON.stringify({ permitidos: [...new Set(lista)] }, null, 2));
  }

  permitir(numero: string) {
    const n = numero === '*' ? '*' : numero.replace(/\D/g, '');
    if (n) this.guardar([...this.permitidos(), n]);
    return this.ver();
  }

  quitar(numero: string) {
    this.guardar(this.permitidos().filter((x) => x !== numero));
    return this.ver();
  }

  ver() {
    return { estado: this.estado, qr: this.qr, numero: this.numero, permitidos: this.permitidos(), agente: !!process.env.ANTHROPIC_API_KEY };
  }

  async conectar() {
    if (this.sock) return this.ver();
    this.estado = 'esperando';
    const { state, saveCreds } = await useMultiFileAuthState(this.dir);
    const version = await fetchLatestBaileysVersion().then((v) => v.version).catch(() => undefined);
    const sock = makeWASocket({ auth: state, version, logger: pino({ level: 'silent' }) as never, browser: ['Rumen TAC', 'Chrome', '1.0'], markOnlineOnConnect: false, syncFullHistory: false });
    this.sock = sock;
    sock.ev.on('creds.update', saveCreds);
    sock.ev.on('connection.update', async (u) => {
      if (u.qr) { this.qr = await QRCode.toDataURL(u.qr, { margin: 1, width: 440 }); this.estado = 'esperando'; }
      if (u.connection === 'open') { this.estado = 'conectado'; this.qr = null; this.numero = sock.user?.id?.split(':')[0]?.split('@')[0] ?? null; this.log.log('Vinculado'); }
      if (u.connection === 'close') {
        const codigo = (u.lastDisconnect?.error as { output?: { statusCode?: number } } | undefined)?.output?.statusCode;
        this.sock = null;
        if (codigo === DisconnectReason.loggedOut) { rmSync(this.dir, { recursive: true, force: true }); this.estado = 'apagado'; this.qr = null; this.numero = null; }
        else setTimeout(() => this.conectar().catch((e) => this.log.warn(e.message)), 1500);
      }
    });
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return;
      for (const m of messages) {
        const jid = m.key.remoteJid ?? '';
        if (m.key.fromMe || !(jid.endsWith('@s.whatsapp.net') || jid.endsWith('@lid'))) continue;
        const texto = m.message?.conversation ?? m.message?.extendedTextMessage?.text;
        if (!texto) continue;
        const quien = ((m.key as { senderPn?: string }).senderPn ?? jid).split('@')[0];
        const lista = this.permitidos();
        const puede = lista.includes('*') || lista.some((p) => quien.endsWith(p));
        const respuesta = puede ? await this.preguntar(jid, texto) : 'Este número no está asociado a una cuenta de Rumen TAC.';
        await sock.sendMessage(jid, { text: respuesta }).catch((e) => this.log.warn(e.message));
      }
    });
    return this.ver();
  }

  async salir() {
    await this.sock?.logout().catch(() => undefined);
    this.sock = null; this.estado = 'apagado'; this.qr = null; this.numero = null;
    rmSync(this.dir, { recursive: true, force: true });
    return this.ver();
  }

  private async preguntar(jid: string, texto: string) {
    if (!process.env.ANTHROPIC_API_KEY) return 'El agente de Rumen TAC todavía no está encendido.';
    const historia = [...(this.charlas.get(jid) ?? []), { rol: 'usuario' as const, texto }].slice(-12);
    try {
      const r = await fetch(`http://localhost:${process.env.PORT ?? 4000}/api/agente`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mensajes: historia }) });
      const d = (await r.json()) as { texto?: string; message?: string };
      const respuesta = d.texto || d.message || 'No pude responder ahora. Probá de nuevo en un rato.';
      this.charlas.set(jid, [...historia, { rol: 'agente' as const, texto: respuesta }].slice(-12));
      return respuesta;
    } catch {
      return 'No pude responder ahora. Probá de nuevo en un rato.';
    }
  }
}

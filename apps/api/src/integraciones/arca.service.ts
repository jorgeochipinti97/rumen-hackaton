import { Injectable } from '@nestjs/common';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { signCms } from './cms-signer';

export type Padron = { configurado: boolean; ok: boolean; texto: string; estado?: string | null; nombre?: string | null };
type Ticket = { token: string; sign: string; vence: string };

const SERVICIO = 'ws_sr_padron_a13';
const tag = (xml: string, n: string) => xml.match(new RegExp(`<(?:\\w+:)?${n}[^>]*>([\\s\\S]*?)</(?:\\w+:)?${n}>`))?.[1] ?? null;
const desescapar = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

@Injectable()
export class ArcaService {
  private cert = process.env.ARCA_CERT_B64 ? Buffer.from(process.env.ARCA_CERT_B64, 'base64').toString('utf8') : '';
  private key = process.env.ARCA_KEY_B64 ? Buffer.from(process.env.ARCA_KEY_B64, 'base64').toString('utf8') : '';
  private cuit = process.env.ARCA_CUIT ?? '';
  private wsaa = process.env.ARCA_WSAA_URL ?? 'https://wsaa.afip.gov.ar/ws/services/LoginCms';
  private padron = process.env.ARCA_PADRON_URL ?? 'https://aws.afip.gov.ar/sr-padron/webservices/personaServiceA13';
  private archivo = join(process.cwd(), 'arca-ticket.local.json');
  private pendiente: Promise<Ticket> | null = null;

  configurado() {
    return !!(this.cert && this.key && this.cuit);
  }

  private guardado(): Ticket | null {
    if (!existsSync(this.archivo)) return null;
    const t = JSON.parse(readFileSync(this.archivo, 'utf8')) as Ticket;
    return new Date(t.vence).getTime() - Date.now() > 5 * 60 * 1000 ? t : null;
  }

  private async ticket(): Promise<Ticket> {
    const t = this.guardado();
    if (t) return t;
    this.pendiente ??= this.login().finally(() => (this.pendiente = null));
    return this.pendiente;
  }

  private async login(): Promise<Ticket> {
    const ahora = new Date();
    const iso = (d: Date) => d.toISOString().replace(/\.\d{3}Z$/, 'Z');
    const tra =
      '<?xml version="1.0" encoding="UTF-8"?><loginTicketRequest version="1.0"><header>' +
      `<uniqueId>${Math.floor(ahora.getTime() / 1000)}</uniqueId>` +
      `<generationTime>${iso(new Date(ahora.getTime() - 10 * 60 * 1000))}</generationTime>` +
      `<expirationTime>${iso(new Date(ahora.getTime() + 12 * 60 * 60 * 1000 - 60 * 1000))}</expirationTime>` +
      `</header><service>${SERVICIO}</service></loginTicketRequest>`;
    const cms = signCms(Buffer.from(tra), this.cert, this.key).toString('base64');
    const r = await fetch(this.wsaa, {
      method: 'POST',
      headers: { 'Content-Type': 'text/xml; charset=utf-8', SOAPAction: '""' },
      body:
        '<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wsaa="http://wsaa.view.sua.dvadac.desein.afip.gov">' +
        `<soapenv:Body><wsaa:loginCms><wsaa:in0>${cms}</wsaa:in0></wsaa:loginCms></soapenv:Body></soapenv:Envelope>`,
      signal: AbortSignal.timeout(20000),
    });
    const xml = await r.text();
    const falla = tag(xml, 'faultstring');
    if (falla) throw new Error(`WSAA: ${falla}`);
    const ta = desescapar(tag(xml, 'loginCmsReturn') ?? '');
    const token = tag(ta, 'token'), sign = tag(ta, 'sign'), vence = tag(ta, 'expirationTime');
    if (!token || !sign || !vence) throw new Error('WSAA: respuesta sin ticket');
    const ticket = { token, sign, vence };
    writeFileSync(this.archivo, JSON.stringify(ticket));
    return ticket;
  }

  async persona(cuit: string): Promise<Padron> {
    if (!this.configurado()) return { configurado: false, ok: false, texto: 'Sin certificado cargado' };
    try {
      const t = await this.ticket();
      const r = await fetch(this.padron, {
        method: 'POST',
        headers: { 'Content-Type': 'text/xml; charset=utf-8', SOAPAction: '""' },
        body:
          '<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:a13="http://a13.soap.ws.server.puc.sr/">' +
          `<soapenv:Body><a13:getPersona><token>${t.token}</token><sign>${t.sign}</sign><cuitRepresentada>${this.cuit}</cuitRepresentada><idPersona>${cuit}</idPersona></a13:getPersona></soapenv:Body></soapenv:Envelope>`,
        signal: AbortSignal.timeout(20000),
      });
      const xml = await r.text();
      const falla = tag(xml, 'faultstring');
      if (falla) throw new Error(falla);
      const p = tag(xml, 'persona');
      if (!p) throw new Error('sin datos');
      const estado = tag(p, 'estadoClave');
      const nombre = tag(p, 'razonSocial') ?? [tag(p, 'apellido'), tag(p, 'nombre')].filter(Boolean).join(' ');
      return { configurado: true, ok: estado === 'ACTIVO', estado, nombre, texto: `Padrón: ${nombre || cuit}, clave ${String(estado).toLowerCase()}` };
    } catch (e) {
      return { configurado: true, ok: false, texto: `No se pudo consultar (${(e as Error).message})` };
    }
  }
}

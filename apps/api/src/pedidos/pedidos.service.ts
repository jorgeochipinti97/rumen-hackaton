import { Prisma } from '@prisma/client';
import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException, OnApplicationBootstrap } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { PrismaService } from '../prisma.service';
import { BcraService } from '../integraciones/bcra.service';
import { BfaService } from '../integraciones/bfa.service';
import { NasaService } from '../integraciones/nasa.service';
import { SentinelService } from '../integraciones/sentinel.service';
import { ArcaService } from '../integraciones/arca.service';
import { ANTENA_USD, CARAVANA_USD, DOLAR, NOVILLO, SONDA_USD } from '../mercado';
import { DESTINOS, reglaDe } from '../destinos';
import { CrearPedidoDto, ResolverDto } from './pedidos.dto';
import { perfil } from '../perfil';

const conEventos = { eventos: { orderBy: { ts: 'asc' as const } } };

@Injectable()
export class PedidosService implements OnApplicationBootstrap {
  constructor(private db: PrismaService, private bcra: BcraService, private bfa: BfaService, private nasa: NasaService, private sentinel: SentinelService, private arca: ArcaService) {}

  async onApplicationBootstrap() {
    try {
      for (const v of await this.db.pedido.findMany({ where: { cotizacion: { not: Prisma.DbNull } } })) {
        const c = v.cotizacion as any;
        if (!c || c.especie) continue;
        const o = v.oferta as any;
        const r = reglaDe(v.destino);
        if (r.precio !== NOVILLO) {
          for (const k of ['hacienda', 'kit', 'total', 'garantia']) c[k].kg = Math.round(c[k].pesos / r.precio);
          if (o) { o.cuotaKg = Math.round((o.cuotaKg * NOVILLO) / r.precio); o.totalKg = o.cuotaKg * o.cuotas; }
        }
        c.novillo = r.precio; c.especie = r.especie; c.categoria = r.categoria; c.mercado = r.mercado;
        await this.db.pedido.update({ where: { id: v.id }, data: { cotizacion: c, ...(o ? { oferta: o } : {}) } });
      }
      if (!(await this.db.pedido.count())) {
      const { id } = await this.crear({ campoId: (perfil().campos[1] ?? perfil().campos[0]).id, cantidad: 1, precio: 2500000, plazo: 5, kit: true });
      await this.cotizar(id);
      await this.enviar(id);
      await this.resolver(id, { aprobado: true, tasa: 8, plazo: 5 });
      await this.aceptar(id);
      const campoGrano = perfil().campos[2] ?? perfil().campos[0];
      const grano = await this.crear({ campoId: campoGrano.id, destino: 'grano', cantidad: 1, precio: 20000000, plazo: 9, kit: true });
      await this.cotizar(grano.id);
      await this.enviar(grano.id);
      await this.resolver(grano.id, { aprobado: true, tasa: 8, plazo: 9 });
      await this.aceptar(grano.id);
      }
      await this.alPrecioVigente();
      if (await this.db.pedido.count({ where: { paso: 'terminado' } })) return;
      const campoViejo = perfil().campos[0];
      const viejo = await this.crear({ campoId: campoViejo.id, destino: 'grano', cantidad: 1, precio: 15000000, plazo: 9, kit: true });
      await this.cotizar(viejo.id);
      await this.enviar(viejo.id);
      await this.resolver(viejo.id, { aprobado: true, tasa: 8, plazo: 9 });
      await this.aceptar(viejo.id);
      const fin = await this.pasar(viejo.id, 'terminado', 'Prestamista', 'Recibió el pago final. Crédito terminado y garantía liberada');
      const fechas = ['2026-02-17T13:10:00Z', '2026-02-17T13:11:00Z', '2026-02-18T14:02:00Z', '2026-02-19T15:40:00Z', '2026-02-20T12:25:00Z', '2026-11-20T14:05:00Z'];
      await Promise.all(fin.eventos.map((e, i) => this.db.evento.update({ where: { id: e.id }, data: { ts: new Date(fechas[Math.min(i, fechas.length - 1)]) } })));
      await this.db.pedido.update({ where: { id: viejo.id }, data: { creado: new Date(fechas[0]), oferta: { ...(fin.oferta as object), desde: fechas[4], pagado: fechas[5] } } });
    } catch (e) {
      new Logger('Pedidos').warn(`No se pudo cargar el crédito inicial: ${(e as Error).message}`);
    }
  }

  async actual() {
    const abierta = await this.db.pedido.findFirst({ where: { paso: { in: ['pedido', 'cotizado', 'enviado', 'aprobado'] } }, orderBy: { id: 'desc' }, include: conEventos });
    return abierta ?? this.db.pedido.findFirst({ orderBy: { id: 'desc' }, include: conEventos });
  }

  todos() {
    return this.db.pedido.findMany({ orderBy: { id: 'desc' }, include: conEventos });
  }

  async crear(dto: CrearPedidoDto) {
    const yo = perfil();
    const campo = yo.campos.find((c) => c.id === dto.campoId);
    if (!campo) throw new BadRequestException('Ese campo no es tuyo');
    if (!/^\d{11}$/.test(yo.cuit)) throw new BadRequestException('Falta cargar el CUIT en tu perfil');
    const { campoId, ...resto } = dto;
    const destino = dto.destino ?? 'vientres';
    const d = DESTINOS[destino];
    const unidad = dto.cantidad === 1 ? d.uno : d.unidad;
    const titulo = `${d.nombre}: ${dto.cantidad} ${unidad}`;
    return this.db.pedido.create({
      data: {
        ...resto,
        destino,
        titulo,
        unidad,
        plazoUnidad: d.plazoUnidad,
        plazoTexto: `${dto.plazo} ${d.plazoUnidad}`,
        kit: d.kit ? (dto.kit ?? true) : false,
        cuit: yo.cuit,
        productor: yo.nombre,
        campo: `${campo.nombre}, ${campo.localidad}`,
        lat: campo.lat,
        lon: campo.lon,
        eventos: { create: { paso: 'pedido', quien: 'Productor', texto: `Pidió crédito: ${titulo}` } },
      },
      include: conEventos,
    });
  }

  async cotizar(id: number) {
    const p = await this.en(id, 'pedido');
    return this.pasar(id, 'cotizado', 'Rumen TAC', 'Verificó al productor y selló la cotización', { cotizacion: await this.armar(p) });
  }

  private kitUsd(p: { kit: boolean; destino: string; cantidad: number }) {
    const d = DESTINOS[p.destino] ?? DESTINOS.vientres;
    return !p.kit || !d.kit ? 0 : ANTENA_USD + (d.kit === 'grano' ? SONDA_USD : CARAVANA_USD) * p.cantidad;
  }

  private cuota(plazoUnidad: string, capital: number, tasa: number, plazo: number) {
    const i = tasa / 100, anual = plazoUnidad === 'años';
    const cuotas = anual ? plazo : 1;
    const cuotaKg = Math.round(anual ? (i ? (capital * i) / (1 - (1 + i) ** -plazo) : capital / plazo) : capital * (1 + (i * plazo) / 12));
    return { cuotas, cuotaKg, totalKg: cuotaKg * cuotas };
  }

  private async armar(p: { cuit: string; productor: string; campo: string | null; titulo: string; destino: string; lat: number | null; lon: number | null; cantidad: number; precio: number; plazo: number; plazoTexto: string; kit: boolean }) {
    const ubicado = p.lat != null && p.lon != null;
    const [deudas, clima, imagen, padron] = await Promise.all([
      this.bcra.deudas(p.cuit),
      ubicado ? this.nasa.clima(p.lat!, p.lon!) : null,
      ubicado ? this.sentinel.ultima(p.lat!, p.lon!) : null,
      this.arca.persona(p.cuit),
    ]);
    const renspa = perfil().campos.find((x) => x.lat === p.lat && x.lon === p.lon)?.renspa;
    const hacienda = p.cantidad * p.precio;
    const d = DESTINOS[p.destino] ?? DESTINOS.vientres;
    const kitUsd = this.kitUsd(p);
    const kit = kitUsd * DOLAR;
    const total = hacienda + kit;
    const aKilos = (pesos: number) => Math.round(pesos / reglaDe(p.destino).precio);
    const base = {
      cuit: p.cuit,
      productor: p.productor,
      razonSocial: deudas.denominacion,
      campo: p.campo,
      destino: p.titulo,
      hacienda: { pesos: hacienda, kg: aKilos(hacienda) },
      kit: { usd: kitUsd, pesos: kit, kg: aKilos(kit) },
      total: { pesos: total, usd: Math.round(total / DOLAR), kg: aKilos(total) },
      garantia: { que: d.garantia(p.cantidad), pesos: hacienda, kg: aKilos(hacienda), cobertura: Math.round((hacienda / total) * 100) },
      plazo: p.plazo,
      plazoTexto: p.plazoTexto,
      pago: d.pago,
      novillo: reglaDe(p.destino).precio,
      especie: reglaDe(p.destino).especie,
      categoria: reglaDe(p.destino).categoria,
      mercado: reglaDe(p.destino).mercado,
      dolar: DOLAR,
      fecha: new Date().toISOString(),
      verificacion: [
        ...(padron.configurado
          ? [{ fuente: 'ARCA', que: 'Padrón de contribuyentes', estado: padron.ok ? 'ok' : 'alerta', texto: padron.texto, datos: [{ rotulo: 'Razón social', valor: padron.nombre ?? '—' }, { rotulo: 'CUIT', valor: p.cuit }, { rotulo: 'Estado de la clave', valor: padron.estado ? padron.estado.charAt(0) + padron.estado.slice(1).toLowerCase() : '—' }] }]
          : []),
        {
          fuente: 'Banco Central', que: 'Central de deudores', estado: deudas.ok ? 'ok' : 'alerta', texto: deudas.texto,
          datos: deudas.entidades
            ? [{ rotulo: 'Situación', valor: `${deudas.peorSituacion}${deudas.peorSituacion === 1 ? ' · normal' : ''}` }, { rotulo: 'Entidades', valor: String(deudas.entidades) }, { rotulo: 'Período', valor: deudas.periodo ? `${deudas.periodo.slice(4)}/${deudas.periodo.slice(0, 4)}` : '—' }]
            : [{ rotulo: 'Resultado', valor: deudas.texto }],
        },
        ...(renspa ? [{ fuente: 'SENASA', que: 'Registro del establecimiento', estado: 'ok', texto: `RENSPA ${renspa}`, datos: [{ rotulo: 'RENSPA', valor: renspa }, { rotulo: 'Campo', valor: p.campo ?? '—' }, { rotulo: 'Origen del dato', valor: 'Rumen360' }] }] : []),
        ...(imagen
          ? [{ fuente: 'Copernicus', que: 'Sentinel-2 sobre el campo', estado: imagen.ok ? 'ok' : 'alerta', texto: imagen.texto, imagen: imagen.miniatura, datos: imagen.ok ? [{ rotulo: 'Última imagen clara', valor: imagen.fecha!.split('-').reverse().join('/') }, { rotulo: 'Nubosidad', valor: `${String(imagen.nubes).replace('.', ',')} %` }, { rotulo: 'Satélite', valor: String(imagen.satelite).replace('sentinel-', 'Sentinel-').toUpperCase().replace('SENTINEL', 'Sentinel') }] : [{ rotulo: 'Resultado', valor: imagen.texto }] }]
          : []),
        ...(clima
          ? [{ fuente: 'NASA POWER', que: 'Clima del campo', estado: clima.ok ? 'ok' : 'alerta', texto: clima.texto, datos: clima.ok ? [{ rotulo: `Lluvia en ${clima.dias} días`, valor: `${clima.lluviaMm} mm` }, { rotulo: 'Temperatura media', valor: `${String(clima.tempMedia).replace('.', ',')} °C` }] : [{ rotulo: 'Resultado', valor: clima.texto }] }]
          : []),
      ],
    };
    const huella = createHash('sha256').update(JSON.stringify(base)).digest('hex');
    const sello = await this.bfa.sellar(huella);
    return { ...base, huella, sello };
  }

  async enviar(id: number) {
    await this.en(id, 'cotizado');
    return this.pasar(id, 'enviado', 'Rumen TAC', 'Mandó la cotización al prestamista');
  }

  async resolver(id: number, dto: ResolverDto) {
    const p = await this.en(id, 'enviado');
    if (!dto.aprobado) return this.pasar(id, 'rechazado', 'Prestamista', 'Rechazó el pedido');
    const tasa = dto.tasa ?? 0;
    const plazo = dto.plazo ?? p.plazo;
    const plazoTexto = `${plazo} ${p.plazoUnidad}`;
    return this.pasar(id, 'aprobado', 'Prestamista', `Aprobó: ${tasa} % anual en kilos de ${reglaDe(p.destino).especie}, a ${plazoTexto}`, {
      oferta: { tasa, plazo, plazoTexto, ...this.cuota(p.plazoUnidad, (p.cotizacion as any).total.kg as number, tasa, plazo) },
    });
  }

  async aceptar(id: number) {
    await this.en(id, 'aprobado');
    const p = await this.db.pedido.findUnique({ where: { id } });
    return this.pasar(id, 'activo', 'Productor', 'Aceptó la oferta. Crédito activo', { oferta: { ...(p!.oferta as object), desde: new Date().toISOString() } });
  }

  private async alPrecioVigente() {
    for (const p of await this.db.pedido.findMany({ where: { paso: { in: ['cotizado', 'enviado', 'aprobado', 'activo'] } }, orderBy: { id: 'asc' } })) {
      const c = p.cotizacion as any;
      if (!c || c.kit?.usd === this.kitUsd(p)) continue;
      const cotizacion = await this.armar(p);
      const o = p.oferta as any;
      const oferta = o ? { ...o, ...this.cuota(p.plazoUnidad, cotizacion.total.kg, o.tasa, o.plazo) } : undefined;
      await this.db.pedido.update({
        where: { id: p.id },
        data: { cotizacion, ...(oferta ? { oferta } : {}), eventos: { create: { paso: p.paso, quien: 'Rumen TAC', texto: `Actualizó la cotización al precio vigente del kit (USD ${cotizacion.kit.usd}) y la volvió a sellar` } } },
      });
    }
  }

  private async en(id: number, paso: string) {
    const p = await this.db.pedido.findUnique({ where: { id } });
    if (!p) throw new NotFoundException('No existe ese pedido');
    if (p.paso !== paso) throw new ConflictException(`El pedido está en «${p.paso}», no en «${paso}»`);
    return p;
  }

  private pasar(id: number, paso: string, quien: string, texto: string, data: object = {}) {
    return this.db.pedido.update({ where: { id }, data: { ...data, paso, eventos: { create: { paso, quien, texto } } }, include: conEventos });
  }
}

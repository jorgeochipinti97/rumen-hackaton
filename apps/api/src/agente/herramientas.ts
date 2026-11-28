import { reglaDe } from '../destinos';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { GarantiaService } from '../garantia/garantia.service';
import { BcraService } from '../integraciones/bcra.service';
import { NasaService } from '../integraciones/nasa.service';
import { SentinelService } from '../integraciones/sentinel.service';
import { ArcaService } from '../integraciones/arca.service';
import { DESTINOS } from '../destinos';
import { perfil } from '../perfil';

export type Herramienta = { name: string; description: string; input_schema: { type: 'object'; properties: Record<string, unknown>; required?: string[]; additionalProperties: false } };

const credito = { credito: { type: 'integer', description: 'Número del crédito. Si falta, se usa el último vigente.' } };

export const HERRAMIENTAS: Herramienta[] = [
  { name: 'estado_garantias', description: 'Estado de la garantía de todos los créditos vigentes de la cartera: equipos reportando, lecturas, avisos, cuánto falta cobrar y cuándo es el próximo cobro. Es la consulta del prestamista.', input_schema: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'listar_creditos', description: 'Lista los créditos del productor con su estado, categoría (hacienda o grano), monto en kilos de novillo o de soja según la categoría, plazo, tasa y próxima cuota.', input_schema: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'leer_caravana', description: 'Última lectura firmada de las caravanas de un crédito de hacienda: número oficial del animal, temperatura, estado y avisos.', input_schema: { type: 'object', properties: credito, additionalProperties: false } },
  { name: 'leer_sonda', description: 'Última lectura de las sondas de silobolsa de un crédito de grano: CO2, humedad, estado y avisos.', input_schema: { type: 'object', properties: credito, additionalProperties: false } },
  { name: 'ver_cotizacion', description: 'La cotización sellada de un crédito: destino, monto, garantía, verificaciones y huella en Blockchain Federal.', input_schema: { type: 'object', properties: credito, additionalProperties: false } },
  { name: 'consultar_deudas', description: 'Central de deudores del Banco Central para el CUIT del productor.', input_schema: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'consultar_padron', description: 'Padrón de ARCA para el CUIT del productor.', input_schema: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'consultar_senasa', description: 'RENSPA de cada campo del productor, según lo cargado en Rumen360.', input_schema: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'clima_campo', description: 'Lluvia y temperatura de los últimos 30 días en el campo de un crédito, de NASA POWER.', input_schema: { type: 'object', properties: credito, additionalProperties: false } },
  { name: 'imagen_satelital', description: 'Fecha y nubosidad de la última imagen clara de Sentinel-2 sobre el campo de un crédito.', input_schema: { type: 'object', properties: credito, additionalProperties: false } },
];

@Injectable()
export class Herramientas {
  constructor(private db: PrismaService, private garantia: GarantiaService, private bcra: BcraService, private nasa: NasaService, private sentinel: SentinelService, private arca: ArcaService) {}

  private async pedido(id?: number, kit?: 'hacienda' | 'grano') {
    const todos = await this.db.pedido.findMany({ orderBy: { id: 'asc' } });
    const activos = [...todos].reverse().filter((x) => x.paso === 'activo');
    const p = todos.find((x) => x.id === id) ?? (kit && activos.find((x) => DESTINOS[x.destino]?.kit === kit)) ?? activos[0] ?? todos[todos.length - 1];
    if (!p) throw new Error('No hay créditos cargados');
    return { p, todos };
  }

  private async equipos(id?: number, kit?: 'hacienda' | 'grano') {
    const { p, todos } = await this.pedido(id, kit);
    const tipo = DESTINOS[p.destino]?.kit ?? null;
    const antes = todos.filter((x) => x.paso === 'activo' && x.id < p.id && (DESTINOS[x.destino]?.kit ?? null) === tipo).reduce((s, x) => s + x.cantidad, 0);
    const g = await this.garantia.ver(p.lat != null && p.lon != null ? { lat: p.lat, lon: p.lon } : null, tipo, antes, p.cantidad, p.id);
    return { p, g };
  }

  private proximo(p: { paso: string; oferta: unknown; plazoUnidad: string; creado: Date }) {
    const o = p.oferta as { desde?: string; plazo: number; cuotaKg: number } | null;
    if (p.paso !== 'activo' || !o) return null;
    const d = new Date(o.desde ?? p.creado);
    const cuando = p.plazoUnidad === 'años' ? new Date(d.getFullYear() + 1, d.getMonth(), 1) : new Date(d.getFullYear(), d.getMonth() + o.plazo, 1);
    return { mes: cuando.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }), kg: o.cuotaKg };
  }

  async ejecutar(nombre: string, entrada: Record<string, unknown> = {}): Promise<unknown> {
    const id = typeof entrada.credito === 'number' ? entrada.credito : undefined;
    const yo = perfil();
    switch (nombre) {
      case 'listar_creditos':
        return (await this.db.pedido.findMany({ orderBy: { id: 'asc' } })).map((p) => ({ credito: p.id, destino: p.titulo, campo: p.campo, estado: p.paso, categoria: reglaDe(p.destino).categoria, se_mide_en: `kilos de ${reglaDe(p.destino).especie}`, monto_kg: (p.cotizacion as any)?.total?.kg ?? null, monto_pesos: (p.cotizacion as any)?.total?.pesos ?? p.cantidad * p.precio, plazo: p.plazoTexto, oferta: p.oferta, otorgado: (p.oferta as any)?.desde ?? null, proximo_pago: this.proximo(p), }));
      case 'estado_garantias': {
        const vigentes = await this.db.pedido.findMany({ where: { paso: 'activo' }, orderBy: { id: 'asc' } });
        const creditos = await Promise.all(vigentes.map(async (v) => {
          const { g } = await this.equipos(v.id);
          const o = v.oferta as { tasa: number; plazoTexto: string; cuotaKg: number; totalKg: number } | null;
          const total = g.animales.length + g.bolsas.length, vivos = g.animales.length + g.bolsas.filter((b) => b.senal).length;
          return {
            credito: v.id, productor: v.productor, destino: v.titulo, campo: v.campo, categoria: reglaDe(v.destino).categoria, se_mide_en: `kilos de ${reglaDe(v.destino).especie}`,
            prestado_kg: (v.cotizacion as any)?.total?.kg ?? null, prestado_pesos: (v.cotizacion as any)?.total?.pesos ?? null, tasa_anual: o?.tasa ?? null, plazo: o?.plazoTexto ?? null, a_cobrar_kg: o?.totalKg ?? null, proximo_cobro: this.proximo(v),
            garantia: { comprometido: `${v.cantidad} ${v.unidad}`, equipos_reportando: `${vivos} de ${total}`, lecturas_firmadas: g.animales.every((a) => a.firma) && g.bolsas.every((b) => b.equipo !== 'sin-enlace'),
              animales: g.animales.map((a) => ({ numero_oficial: a.numero, temperatura_c: a.temp_c, estado: a.estado, lectura: a.ts })),
              silobolsas: g.bolsas.map((b) => ({ lote: b.lote, co2_pct: b.co2, humedad_pct: b.humedad, estado: b.estado, con_senal: b.senal })) },
            avisos: g.avisos.map((a) => a.texto), en_orden: g.avisos.length === 0 && vivos === total,
          };
        }));
        return { vigentes: creditos.length, con_avisos: creditos.filter((c) => !c.en_orden).length, creditos };
      }
      case 'leer_caravana': {
        const { p, g } = await this.equipos(id, 'hacienda');
        if (g.tipo !== 'hacienda') return { credito: p.id, mensaje: 'Este crédito no tiene caravanas: su garantía no es hacienda.' };
        return { credito: p.id, campo: p.campo, comprometidos: p.cantidad, caravanas: g.animales.map((a) => ({ numero_oficial: a.numero, temperatura_c: a.temp_c, estado: a.estado, firma_valida: a.firma, lectura: a.ts })), avisos: g.avisos.map((a) => a.texto) };
      }
      case 'leer_sonda': {
        const { p, g } = await this.equipos(id, 'grano');
        if (g.tipo !== 'grano') return { credito: p.id, mensaje: 'Este crédito no tiene sondas: su garantía no es grano.' };
        return { credito: p.id, campo: p.campo, comprometidas: p.cantidad, bolsas: g.bolsas.map((b) => ({ lote: b.lote, co2_pct: b.co2, humedad_pct: b.humedad, estado: b.estado, con_senal: b.senal })), avisos: g.avisos.map((a) => a.texto) };
      }
      case 'ver_cotizacion': {
        const { p } = await this.pedido(id);
        return p.cotizacion ?? { credito: p.id, mensaje: 'Todavía no se cotizó.' };
      }
      case 'consultar_deudas':
        return this.bcra.deudas(yo.cuit);
      case 'consultar_padron':
        return this.arca.persona(yo.cuit);
      case 'consultar_senasa':
        return yo.campos.map((c) => ({ campo: c.nombre, renspa: c.renspa ?? null, fuente: 'Rumen360' }));
      case 'clima_campo': {
        const { p } = await this.pedido(id);
        return p.lat == null || p.lon == null ? { mensaje: 'El crédito no tiene campo ubicado.' } : this.nasa.clima(p.lat, p.lon);
      }
      case 'imagen_satelital': {
        const { p } = await this.pedido(id);
        return p.lat == null || p.lon == null ? { mensaje: 'El crédito no tiene campo ubicado.' } : this.sentinel.ultima(p.lat, p.lon);
      }
      default:
        throw new Error(`No existe la herramienta ${nombre}`);
    }
  }
}

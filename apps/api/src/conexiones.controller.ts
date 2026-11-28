import { Controller, Get } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { GarantiaService } from './garantia/garantia.service';
import { BcraService } from './integraciones/bcra.service';
import { NasaService } from './integraciones/nasa.service';
import { SentinelService } from './integraciones/sentinel.service';
import { ArcaService } from './integraciones/arca.service';
import { HERRAMIENTAS } from './agente/herramientas';
import { perfil } from './perfil';

type Conexion = { nombre: string; tipo: string; para: string; estado: 'ok' | 'alerta' | 'apagado'; detalle: string };

@Controller('conexiones')
export class ConexionesController {
  private guardado: { hasta: number; dato: Promise<Conexion[]> } | null = null;

  constructor(private db: PrismaService, private garantia: GarantiaService, private bcra: BcraService, private nasa: NasaService, private sentinel: SentinelService, private arca: ArcaService) {}

  @Get() ver() {
    if (!this.guardado || this.guardado.hasta < Date.now()) this.guardado = { hasta: Date.now() + 30000, dato: this.armar() };
    return this.guardado.dato;
  }

  private async armar(): Promise<Conexion[]> {
    const yo = perfil(), campo = yo.campos[0];
    const [padron, deudas, imagen, clima, hacienda, grano, sellada] = await Promise.all([
      this.arca.persona(yo.cuit),
      this.bcra.deudas(yo.cuit),
      this.sentinel.ultima(campo.lat, campo.lon),
      this.nasa.clima(campo.lat, campo.lon),
      this.garantia.ver(null, 'hacienda', 0, 99),
      this.garantia.ver(null, 'grano', 0, 1),
      this.db.pedido.findFirst({ where: { NOT: { cotizacion: { equals: undefined } } }, orderBy: { id: 'desc' } }),
    ]);
    const cot = sellada?.cotizacion as any;
    const conRenspa = yo.campos.filter((c) => c.renspa).length;
    const sonda = grano.bolsas[0];
    return [
      { nombre: 'Rumen360', tipo: 'Gestión ganadera', para: 'Campos, potreros, animales y su trazabilidad', estado: 'ok', detalle: `${yo.campos.length} campos · ${yo.campos.reduce((s, c) => s + c.cabezas, 0).toLocaleString('es-AR')} cabezas, animal por animal` },
      { nombre: 'ARCA', tipo: 'Estado', para: 'Quién es el productor: padrón', estado: !padron.configurado ? 'apagado' : padron.ok ? 'ok' : 'alerta', detalle: padron.texto },
      { nombre: 'Banco Central', tipo: 'Estado', para: 'Qué debe: central de deudores', estado: deudas.ok ? 'ok' : 'alerta', detalle: deudas.texto },
      { nombre: 'SENASA', tipo: 'Estado', para: 'Qué tiene declarado: RENSPA', estado: conRenspa ? 'ok' : 'alerta', detalle: `${conRenspa} de ${yo.campos.length} campos con RENSPA cargado en Rumen360` },
      { nombre: 'Copernicus', tipo: 'Satélite', para: 'El campo visto desde el espacio: Sentinel-2', estado: imagen.ok ? 'ok' : 'alerta', detalle: imagen.texto },
      { nombre: 'NASA POWER', tipo: 'Satélite', para: 'Lluvia y temperatura del campo', estado: clima.ok ? 'ok' : 'alerta', detalle: clima.texto },
      { nombre: 'Caravanas inteligentes', tipo: 'Hardware', para: 'La hacienda en garantía, animal por animal', estado: hacienda.animales.length ? 'ok' : 'alerta', detalle: hacienda.animales.length ? `${hacienda.animales.length} reportando, con firma válida` : 'Ninguna reportando' },
      { nombre: 'Sondas de silobolsa', tipo: 'Hardware', para: 'El grano en garantía: CO2 y humedad', estado: sonda?.senal ? 'ok' : 'alerta', detalle: sonda?.senal ? `CO2 ${String(sonda.co2).replace('.', ',')} % · ${sonda.estado}` : 'Sin señal' },
      { nombre: 'Blockchain Federal Argentina', tipo: 'Sello', para: 'Cada cotización queda sellada con fecha cierta', estado: cot?.sello?.ok ? 'ok' : 'alerta', detalle: cot?.sello?.ok ? `Última huella: ${String(cot.huella).slice(0, 16)}…` : 'Todavía no se selló ninguna cotización' },
      { nombre: 'Servidor MCP', tipo: 'Agentes', para: 'El agente de un banco consulta la misma garantía', estado: 'ok', detalle: `${HERRAMIENTAS.length} herramientas en /api/mcp` },
      { nombre: 'Agente TAC', tipo: 'Agentes', para: 'Responde en lenguaje natural con los datos del sistema', estado: process.env.ANTHROPIC_API_KEY ? 'ok' : 'apagado', detalle: process.env.ANTHROPIC_API_KEY ? 'En línea' : 'Falta cargar la clave del modelo' },
    ];
  }
}

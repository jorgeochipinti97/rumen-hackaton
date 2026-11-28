import { BadRequestException, Body, Controller, Get, Post, Query } from '@nestjs/common';
import { GarantiaService } from './garantia.service';
import { PrismaService } from '../prisma.service';
import { DESTINOS } from '../destinos';
import { perfil } from '../perfil';

@Controller('garantia')
export class GarantiaController {
  constructor(private garantia: GarantiaService, private db: PrismaService) {}

  @Get() async ver(@Query('id') id?: string) {
    const activos = await this.db.pedido.findMany({ where: { paso: 'activo' }, orderBy: { id: 'asc' } });
    const p = activos.find((x) => x.id === Number(id)) ?? activos[activos.length - 1];
    if (!p) return { centro: null, tipo: null, campoId: null, animales: [], bolsas: [], avisos: [] };
    const tipo = DESTINOS[p.destino]?.kit ?? null;
    const antes = activos.filter((x) => x.id < p.id && (DESTINOS[x.destino]?.kit ?? null) === tipo).reduce((s, x) => s + x.cantidad, 0);
    const campoId = perfil().campos.find((c) => c.lat === p.lat && c.lon === p.lon)?.id ?? null;
    return { ...(await this.garantia.ver(p.lat != null && p.lon != null ? { lat: p.lat, lon: p.lon } : null, tipo, antes, p.cantidad, p.id)), campoId };
  }

  @Post('simular') simular(@Body('accion') accion: string) {
    if (accion !== 'fiebre' && accion !== 'mover' && accion !== 'normal') throw new BadRequestException('accion: fiebre, mover o normal');
    return this.garantia.simular(accion);
  }
}

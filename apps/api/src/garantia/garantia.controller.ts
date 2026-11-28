import { BadRequestException, Body, Controller, Get, Post } from '@nestjs/common';
import { GarantiaService } from './garantia.service';
import { PrismaService } from '../prisma.service';

@Controller('garantia')
export class GarantiaController {
  constructor(private garantia: GarantiaService, private db: PrismaService) {}

  /** La garantía del pedido en curso, ubicada en su campo. */
  @Get() async ver() {
    const p = await this.db.pedido.findFirst({ where: { paso: 'activo' }, orderBy: { id: 'desc' } });
    return this.garantia.ver(p?.lat != null && p?.lon != null ? { lat: p.lat, lon: p.lon } : null);
  }

  @Post('simular') simular(@Body('accion') accion: string) {
    if (accion !== 'fiebre' && accion !== 'mover' && accion !== 'normal') throw new BadRequestException('accion: fiebre, mover o normal');
    return this.garantia.simular(accion);
  }
}

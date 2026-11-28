import { BadRequestException, Body, Controller, DefaultValuePipe, Get, ParseIntPipe, Post, Query } from '@nestjs/common';
import { GarantiaService } from './garantia.service';

@Controller('garantia')
export class GarantiaController {
  constructor(private garantia: GarantiaService) {}

  @Get() ver(@Query('cantidad', new DefaultValuePipe(10), ParseIntPipe) cantidad: number) {
    return this.garantia.ver(Math.max(1, Math.min(50, cantidad)));
  }

  @Post('simular') simular(@Body('accion') accion: string) {
    if (accion !== 'fiebre' && accion !== 'mover' && accion !== 'normal') throw new BadRequestException('accion: fiebre, mover o normal');
    return this.garantia.simular(accion);
  }
}

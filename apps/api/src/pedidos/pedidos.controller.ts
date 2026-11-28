import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { PedidosService } from './pedidos.service';
import { CrearPedidoDto, ResolverDto } from './pedidos.dto';
import { perfil } from '../perfil';

@Controller('pedidos')
export class PedidosController {
  constructor(private pedidos: PedidosService) {}

  @Get() todos() { return this.pedidos.todos(); }
  @Get('actual') actual() { return this.pedidos.actual(); }
  @Get('productor') productor() {
    const yo = perfil();
    const { animales, ...cuenta } = yo;
    return { ...cuenta, campos: yo.campos.map((c) => ({ ...c, foto: `${process.env.BASE_PUBLICA ?? ''}/api/fotos/campo/${c.id}` })) };
  }
  @Post() crear(@Body() dto: CrearPedidoDto) { return this.pedidos.crear(dto); }
  @Post(':id/cotizar') cotizar(@Param('id', ParseIntPipe) id: number) { return this.pedidos.cotizar(id); }
  @Post(':id/enviar') enviar(@Param('id', ParseIntPipe) id: number) { return this.pedidos.enviar(id); }
  @Post(':id/resolver') resolver(@Param('id', ParseIntPipe) id: number, @Body() dto: ResolverDto) { return this.pedidos.resolver(id, dto); }
  @Post(':id/aceptar') aceptar(@Param('id', ParseIntPipe) id: number) { return this.pedidos.aceptar(id); }
}

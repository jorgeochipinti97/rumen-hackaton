import { Body, Controller, Get, Post } from '@nestjs/common';
import { WppService } from './wpp.service';

@Controller('wpp')
export class WppController {
  constructor(private wpp: WppService) {}

  @Get() ver() { return this.wpp.ver(); }
  @Post('conectar') conectar() { return this.wpp.conectar(); }
  @Post('salir') salir() { return this.wpp.salir(); }
  @Post('permitir') permitir(@Body('numero') numero = '') { return this.wpp.permitir(String(numero)); }
  @Post('quitar') quitar(@Body('numero') numero = '') { return this.wpp.quitar(String(numero)); }
}

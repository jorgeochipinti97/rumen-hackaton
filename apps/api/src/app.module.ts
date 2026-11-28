import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { PedidosController } from './pedidos/pedidos.controller';
import { PedidosService } from './pedidos/pedidos.service';
import { GarantiaController } from './garantia/garantia.controller';
import { GarantiaService } from './garantia/garantia.service';
import { BcraService } from './integraciones/bcra.service';
import { BfaService } from './integraciones/bfa.service';

@Module({
  controllers: [PedidosController, GarantiaController],
  providers: [PrismaService, PedidosService, GarantiaService, BcraService, BfaService],
})
export class AppModule {}

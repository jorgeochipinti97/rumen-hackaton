import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { PedidosController } from './pedidos/pedidos.controller';
import { PedidosService } from './pedidos/pedidos.service';
import { GarantiaController } from './garantia/garantia.controller';
import { GarantiaService } from './garantia/garantia.service';
import { Campo3dController } from './garantia/campo3d.controller';
import { BcraService } from './integraciones/bcra.service';
import { BfaService } from './integraciones/bfa.service';
import { NasaService } from './integraciones/nasa.service';
import { FotosController } from './fotos.controller';

@Module({
  controllers: [PedidosController, GarantiaController, Campo3dController, FotosController],
  providers: [PrismaService, PedidosService, GarantiaService, BcraService, BfaService, NasaService],
})
export class AppModule {}

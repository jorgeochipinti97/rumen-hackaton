import { WppController } from './wpp/wpp.controller';
import { WppService } from './wpp/wpp.service';
import { ReglasController } from './reglas.controller';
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
import { SentinelService } from './integraciones/sentinel.service';
import { ArcaService } from './integraciones/arca.service';
import { Herramientas } from './agente/herramientas';
import { McpController } from './agente/mcp.controller';
import { AgenteController } from './agente/agente.controller';
import { ConexionesController } from './conexiones.controller';

@Module({
  controllers: [PedidosController, GarantiaController, Campo3dController, FotosController, McpController, AgenteController, ConexionesController, ReglasController, WppController],
  providers: [PrismaService, PedidosService, GarantiaService, BcraService, BfaService, NasaService, SentinelService, ArcaService, Herramientas, WppService],
})
export class AppModule {}

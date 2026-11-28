import { Body, Controller, Get, HttpCode, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { HERRAMIENTAS, Herramientas } from './herramientas';

type Pedido = { jsonrpc: '2.0'; id?: number | string; method: string; params?: any };

@Controller('mcp')
export class McpController {
  constructor(private herramientas: Herramientas) {}

  @Get() info() {
    return { nombre: 'rumen-tac', protocolo: 'MCP · Streamable HTTP', herramientas: HERRAMIENTAS.map((h) => h.name) };
  }

  @Post() @HttpCode(200) async rpc(@Body() cuerpo: Pedido | Pedido[], @Res() res: Response) {
    const lista = Array.isArray(cuerpo) ? cuerpo : [cuerpo];
    const respuestas = (await Promise.all(lista.map((p) => this.uno(p)))).filter(Boolean);
    if (!respuestas.length) return res.status(202).end();
    res.json(Array.isArray(cuerpo) ? respuestas : respuestas[0]);
  }

  private async uno(p: Pedido) {
    if (p.id === undefined) return null;
    const ok = (result: unknown) => ({ jsonrpc: '2.0', id: p.id, result });
    switch (p.method) {
      case 'initialize':
        return ok({ protocolVersion: p.params?.protocolVersion ?? '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'rumen-tac', version: '1.0.0' } });
      case 'ping':
        return ok({});
      case 'tools/list':
        return ok({ tools: HERRAMIENTAS.map((h) => ({ name: h.name, description: h.description, inputSchema: h.input_schema })) });
      case 'tools/call':
        try {
          const dato = await this.herramientas.ejecutar(p.params?.name, p.params?.arguments ?? {});
          return ok({ content: [{ type: 'text', text: JSON.stringify(dato) }] });
        } catch (e) {
          return ok({ content: [{ type: 'text', text: (e as Error).message }], isError: true });
        }
      default:
        return { jsonrpc: '2.0', id: p.id, error: { code: -32601, message: `Método no soportado: ${p.method}` } };
    }
  }
}

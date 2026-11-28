import { Body, Controller, Get, Post, ServiceUnavailableException } from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';
import { HERRAMIENTAS, Herramientas } from './herramientas';
import { perfil } from '../perfil';

type Turno = { rol: 'usuario' | 'agente'; texto: string };

@Controller('agente')
export class AgenteController {
  constructor(private herramientas: Herramientas) {}

  @Get('estado') estado() {
    return { disponible: !!process.env.ANTHROPIC_API_KEY, herramientas: HERRAMIENTAS.map((h) => ({ nombre: h.name, que: h.description })) };
  }

  @Post() async charlar(@Body('mensajes') mensajes: Turno[] = [], @Body('rol') rol = 'productor') {
    if (!process.env.ANTHROPIC_API_KEY) throw new ServiceUnavailableException('Falta cargar ANTHROPIC_API_KEY en apps/api/.env');
    const cliente = new Anthropic();
    const historia: Anthropic.Beta.BetaMessageParam[] = mensajes.slice(-12).map((m) => ({ role: m.rol === 'usuario' ? 'user' : 'assistant', content: m.texto }));
    const usadas: string[] = [];
    const quien = rol === 'prestamista' ? `Hablás con el prestamista (banco o privado) que le prestó a ${perfil().nombre}: tratalo de vos, hablale de su cartera, sus cobros y el estado de las garantías, y empezá por estado_garantias cuando pregunte cómo están.` : `Hablás con ${perfil().nombre}, productor ganadero.`;
    const sistema = `Sos el agente de Rumen TAC (Trazabilidad Apta Crédito). ${quien} Respondé en español rioplatense, en dos o tres oraciones, con los números que devuelven las herramientas. Escribí texto plano, sin asteriscos ni markdown. Las horas de las herramientas vienen en UTC: pasalas a hora argentina (UTC-3) y no menciones UTC. Los montos van en kilos de novillo. Si una herramienta no devuelve un dato, decilo: nunca inventes lecturas, montos ni estados.`;
    try {
      for (let vuelta = 0; vuelta < 6; vuelta++) {
        const r = await cliente.beta.messages.create({
          model: 'claude-opus-5-5',
          max_tokens: 4000,
          betas: ['server-side-fallback-2026-07-01'],
          fallbacks: 'default',
          output_config: { effort: 'low' },
          system: sistema,
          tools: HERRAMIENTAS.map((h) => ({ ...h, strict: true })),
          messages: historia,
        } as Anthropic.Beta.MessageCreateParamsNonStreaming);
        if (r.stop_reason === 'refusal') return { texto: 'No puedo ayudarte con eso.', herramientas: usadas };
        historia.push({ role: 'assistant', content: r.content as Anthropic.Beta.BetaContentBlockParam[] });
        const llamadas = r.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === 'tool_use');
        if (r.stop_reason !== 'tool_use' || !llamadas.length) {
          return { texto: r.content.filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text').map((b) => b.text).join('\n').trim(), herramientas: usadas };
        }
        const resultados = await Promise.all(
          llamadas.map(async (l): Promise<Anthropic.Beta.BetaToolResultBlockParam> => {
            usadas.push(l.name);
            try {
              return { type: 'tool_result', tool_use_id: l.id, content: JSON.stringify(await this.herramientas.ejecutar(l.name, l.input as Record<string, unknown>)) };
            } catch (e) {
              return { type: 'tool_result', tool_use_id: l.id, content: (e as Error).message, is_error: true };
            }
          }),
        );
        historia.push({ role: 'user', content: resultados });
      }
      return { texto: 'No llegué a una respuesta. Probá preguntarlo de otra forma.', herramientas: usadas };
    } catch (e) {
      if (e instanceof Anthropic.AuthenticationError) throw new ServiceUnavailableException('La clave de Anthropic no es válida');
      if (e instanceof Anthropic.RateLimitError) throw new ServiceUnavailableException('Demasiadas consultas juntas. Probá en un minuto.');
      if (e instanceof Anthropic.APIError) throw new ServiceUnavailableException(`El modelo no respondió (${e.status ?? 'sin conexión'})`);
      throw e;
    }
  }
}

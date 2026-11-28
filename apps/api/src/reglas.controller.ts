import { Controller, Get } from '@nestjs/common';
import { DESTINOS, reglaDe } from './destinos';
import { DOLAR, ESPECIES } from './mercado';

@Controller('reglas')
export class ReglasController {
  @Get() reglas() {
    return {
      dolar: DOLAR,
      especies: ESPECIES,
      destinos: Object.fromEntries(Object.entries(DESTINOS).map(([id, d]) => [id, { nombre: d.nombre, plazoUnidad: d.plazoUnidad, ...reglaDe(id) }])),
    };
  }
}

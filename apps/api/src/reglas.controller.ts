import { Controller, Get } from '@nestjs/common';
import { DESTINOS, reglaDe } from './destinos';
import { ANTENA_USD, CARAVANA_USD, DOLAR, ESPECIES, SONDA_USD } from './mercado';

@Controller('reglas')
export class ReglasController {
  @Get() reglas() {
    return {
      dolar: DOLAR,
      especies: ESPECIES,
      equipos: { caravana: CARAVANA_USD, sonda: SONDA_USD, antena: ANTENA_USD },
      destinos: Object.fromEntries(Object.entries(DESTINOS).map(([id, d]) => [id, { nombre: d.nombre, plazoUnidad: d.plazoUnidad, ...reglaDe(id) }])),
    };
  }
}

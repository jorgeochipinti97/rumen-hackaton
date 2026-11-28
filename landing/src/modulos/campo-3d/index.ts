/**
 * Campo 3D: el motor que dibuja un campo con three.js y sus cuentas geográficas.
 *
 * Es un módulo aparte dentro de la web: NO importa nada del resto de la app
 * (ni `@/…`, ni React, ni la API). La pantalla le pasa los datos ya armados.
 * Así se puede mudar a un paquete del monorepo moviendo la carpeta.
 */
export { crearCampo } from './motor';
export type { Ambiente, CampoVivo, DatosCampo, Mando, PotreroEscena } from './motor';
export { anillosDe, proyeccionPara, solEn } from './geo';
export type { AnimalEscena } from './rodeo';
export { TOPE_CUERPOS } from './rodeo';
export { MODELO } from './ganado';
export type { Marca } from './ganado';

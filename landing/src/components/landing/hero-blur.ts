/**
 * La miniatura del hero, en línea.
 *
 * Son 16px de ancho de `rodeo-pastel.webp` —122 bytes, 187 caracteres
 * dentro del HTML— que `next/image` estira y desenfoca hasta que llega la
 * foto de verdad.
 *
 * ─── POR QUÉ EXISTE ────────────────────────────────────────────────────────
 * La foto del hero pesa 360 KB en webp y tarda cerca de un segundo en bajar,
 * encima del HTML que ya tarda otro. Hasta que llegaba, la primera pantalla
 * era el suelo del hero —`--hero-ground`, crema— con el titular encima: un
 * rectángulo beige donde tenía que haber un rodeo. Se veía la página a medio
 * hacer y después, de golpe, la foto.
 *
 * Con esto el primer cuadro ya tiene la imagen: borrosa, pero con el cielo
 * arriba, el verde abajo y el horizonte donde va. La foto nítida la reemplaza
 * sin corte, en vez de aparecer sobre un vacío.
 *
 * ─── POR QUÉ ESTÁ ESCRITO A MANO Y NO SALE DEL BUILD ───────────────────────
 * `next/image` genera el desenfoque solo para imágenes IMPORTADAS, y
 * `LandingPhoto` recibe la ruta como texto a propósito: las fotos se suben de
 * a una sin pasar por un deploy, y ese es justamente el motivo por el que el
 * componente tiene un `fallback` para cuando el archivo todavía no está.
 *
 * ─── CÓMO SE REGENERA ──────────────────────────────────────────────────────
 * Si cambia la foto del hero, desde la raíz del repo:
 *
 *   node -e "const sharp=require('sharp');sharp('apps/web/public/home/rodeo-pastel.webp').resize(16).webp({quality:40}).toBuffer().then(b=>console.log('data:image/webp;base64,'+b.toString('base64')))"
 *
 * 16px y calidad 40 es donde la miniatura todavía tiene la composición y ya no
 * tiene detalle: más grande engorda el HTML de TODAS las visitas para un
 * desenfoque que igual la tapa.
 */
export const HERO_BLUR_DATA_URL =
  'data:image/webp;base64,UklGRnIAAABXRUJQVlA4IGYAAADQAwCdASoQABUAPu1iqU2ppaQiMAgBMB2JYgCdACHDFpnRyc1LblAA/sOahLOH98sQUb8Q2jBZgCdvZDiUZEdbXAbiCl+QZyO2o77QGYaG6BQS5KhQAsxKfKhdC6jJ4bjVc+foMAA=';

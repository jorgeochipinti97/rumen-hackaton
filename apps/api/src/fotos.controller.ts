import { Controller, Get, Logger, NotFoundException, OnApplicationBootstrap, Param, ParseIntPipe, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { fotoSatelital, perfil } from './perfil';

@Controller('fotos')
export class FotosController implements OnApplicationBootstrap {
  private guardadas = new Map<string, Promise<Buffer>>();

  private traer(clave: string, url: string) {
    let foto = this.guardadas.get(clave);
    if (!foto) {
      foto = fetch(url, { signal: AbortSignal.timeout(30000) }).then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return Buffer.from(await r.arrayBuffer());
      });
      foto.catch(() => this.guardadas.delete(clave));
      this.guardadas.set(clave, foto);
    }
    return foto;
  }

  private suelo(lat: number, lon: number) {
    const lado = 600, dLat = lado / 2 / 110540, dLon = lado / 2 / (111320 * Math.cos((lat * Math.PI) / 180));
    return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=${lon - dLon},${lat - dLat},${lon + dLon},${lat + dLat}&bboxSR=4326&imageSR=3857&size=1000,1000&format=jpg&f=image`;
  }

  onApplicationBootstrap() {
    for (const c of perfil().campos) {
      this.traer(`campo:${c.id}`, fotoSatelital(c)).catch((e) => new Logger('Fotos').warn(`Campo ${c.id}: ${(e as Error).message}`));
      this.traer(`suelo:${c.lat},${c.lon}`, this.suelo(c.lat, c.lon)).catch(() => undefined);
    }
  }

  private async mandar(res: Response, foto: Promise<Buffer>) {
    try {
      res.set({ 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' }).send(await foto);
    } catch {
      res.status(502).end();
    }
  }

  @Get('campo/:id') campo(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
    const c = perfil().campos.find((x) => x.id === id);
    if (!c) throw new NotFoundException();
    return this.mandar(res, this.traer(`campo:${id}`, fotoSatelital(c)));
  }

  @Get('suelo') sueloDe(@Query('lat') lat: string, @Query('lon') lon: string, @Res() res: Response) {
    const la = Number(lat), lo = Number(lon);
    if (!Number.isFinite(la) || !Number.isFinite(lo)) throw new NotFoundException();
    return this.mandar(res, this.traer(`suelo:${la},${lo}`, this.suelo(la, lo)));
  }
}

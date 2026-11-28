import { IsBoolean, IsIn, IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';

export class CrearPedidoDto {
  @IsInt()
  campoId: number;
  @IsOptional() @IsIn(['vientres', 'novillo', 'grano', 'sembrar'])
  destino?: string;
  @IsInt() @Min(1) @Max(5000)
  cantidad: number;
  @IsInt() @Min(1)
  precio: number;
  @IsInt() @Min(1) @Max(24)
  plazo: number;
  @IsOptional() @IsBoolean()
  kit?: boolean;
}

export class ResolverDto {
  @IsBoolean()
  aprobado: boolean;
  @IsOptional() @IsNumber() @Min(0) @Max(100)
  tasa?: number;
  @IsOptional() @IsInt() @Min(1) @Max(24)
  plazo?: number;
}

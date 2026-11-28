import { IsBoolean, IsInt, IsNumber, IsOptional, Matches, Max, Min } from 'class-validator';

export class CrearPedidoDto {
  @Matches(/^\d{11}$/, { message: 'El CUIT son 11 números, sin guiones' })
  cuit: string;
  @IsInt() @Min(1) @Max(50)
  cantidad: number;
  @IsInt() @Min(1)
  precio: number;
  @IsInt() @Min(1) @Max(10)
  plazo: number;
  @IsOptional() @IsBoolean()
  kit?: boolean;
}

export class ResolverDto {
  @IsBoolean()
  aprobado: boolean;
  @IsOptional() @IsNumber() @Min(0) @Max(100)
  tasa?: number;
  @IsOptional() @IsInt() @Min(1) @Max(10)
  plazo?: number;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class DatosPagoDto {
  @ApiProperty({
    example: '4242 4242 4242 4242',
    description:
      '4242... exitosa | 4000... fondos insuficientes | otra rechazo genérico',
  })
  @IsString()
  @IsNotEmpty()
  cardNumber: string;

  @ApiProperty({ example: '12/29', description: 'Fecha de vencimiento MM/YY' })
  @IsString()
  @IsNotEmpty()
  expiry: string;

  @ApiProperty({ example: '123', description: 'Código CVC (3 o 4 dígitos)' })
  @IsString()
  @IsNotEmpty()
  cvc: string;

  @ApiProperty({ example: 'Lucía Gómez', description: 'Titular de la tarjeta' })
  @IsString()
  @IsNotEmpty()
  cardholderName: string;

  @ApiProperty({ example: '+51 999 888 777', description: 'Teléfono de contacto' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({
    example: 'Av. Siempre Viva 123',
    description: 'Dirección de facturación',
  })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ example: '15001', description: 'Código postal' })
  @IsString()
  @IsNotEmpty()
  zip: string;
}

import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DatosPagoDto } from '../../dto/datos-pago.dto.js';
import type { EnvVars } from '../../../config/env.validation.js';

export interface CreatePaymentResponse {
  id_transaccion: string;
  checkout_url: string;
}

export interface ProcessPaymentResponse {
  status?: string;
  failure_reason?: string | null;
  message?: string;
}

@Injectable()
export class MockpayService {
  private readonly logger = new Logger(MockpayService.name);
  private readonly gatewayUrl: string;
  private readonly secretKey: string;

  constructor(configService: ConfigService<EnvVars, true>) {
    this.gatewayUrl = configService.get('PAYMENT_GATEWAY_URL', { infer: true });
    this.secretKey = configService.get('PAYMENT_GATEWAY_SECRET_KEY', { infer: true });
  }

  async crearIntencion(
    amount: number,
    currency: string,
    metadata?: Record<string, unknown>,
  ): Promise<CreatePaymentResponse> {
    let response: Response;
    try {
      response = await fetch(`${this.gatewayUrl}/api/v1/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.secretKey}`,
        },
        body: JSON.stringify({ amount, currency, metadata }),
        signal: AbortSignal.timeout(10000),
      });
    } catch (error) {
      this.logger.error('Error conectando con la pasarela al crear intención', error);
      throw new BadGatewayException(
        'No se pudo conectar con la pasarela de pagos',
      );
    }

    if (response.status >= 500) {
      throw new BadGatewayException('Error interno en la pasarela de pagos');
    }

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new BadGatewayException(
        `Error al crear intención de pago: ${errorBody.message ?? response.statusText}`,
      );
    }

    return (await response.json()) as CreatePaymentResponse;
  }

  async obtenerTransaccion(idTransaccion: string) {
    let response: Response;
    try {
      response = await fetch(
        `${this.gatewayUrl}/api/v1/payments/${idTransaccion}`,
        { signal: AbortSignal.timeout(10000) },
      );
    } catch (error) {
      this.logger.error(`Error consultando transacción ${idTransaccion}`, error);
      throw new BadGatewayException(
        'No se pudo consultar la transacción en la pasarela',
      );
    }

    if (!response.ok) {
      throw new BadGatewayException(
        `Error al consultar transacción: ${response.statusText}`,
      );
    }

    return await response.json();
  }

  async procesarPago(
    idTransaccion: string,
    datosPago: DatosPagoDto,
  ): Promise<ProcessPaymentResponse> {
    let response: Response;
    try {
      response = await fetch(
        `${this.gatewayUrl}/api/v1/payments/${idTransaccion}/process`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(datosPago),
          signal: AbortSignal.timeout(10000),
        },
      );
    } catch (error) {
      this.logger.error(`Error procesando pago ${idTransaccion}`, error);
      throw new BadGatewayException(
        'No se pudo procesar el pago con la pasarela',
      );
    }

    if (response.status >= 500) {
      throw new BadGatewayException(
        'No se pudo procesar el pago con la pasarela',
      );
    }

    const body = (await response.json().catch(() => ({}))) as ProcessPaymentResponse;
    const status = body.status?.toUpperCase();

    if (!response.ok || status === 'FAILED') {
      throw new BadRequestException(
        `Pago rechazado: ${body.failure_reason ?? body.message ?? 'tarjeta rechazada'}`,
      );
    }

    if (status && status !== 'SUCCEEDED') {
      throw new BadRequestException(
        `Pago no aprobado (estado: ${body.status})`,
      );
    }

    return body;
  }

  async cobrar(
    amount: number,
    currency: string,
    datosPago: DatosPagoDto,
    metadata?: Record<string, unknown>,
  ): Promise<CreatePaymentResponse> {
    const intencion = await this.crearIntencion(amount, currency, metadata);
    await this.procesarPago(intencion.id_transaccion, datosPago);
    return intencion;
  }
}

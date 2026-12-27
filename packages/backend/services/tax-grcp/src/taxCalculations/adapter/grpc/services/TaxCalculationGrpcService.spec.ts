import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { promisify } from 'node:util';

import {
  type Server,
  ServerCredentials,
  type ServiceError,
  credentials,
} from '@grpc/grpc-js';
import { GrpcStatusCode } from '@inversifyjs/grpc-core';
import { InversifyGrpcJsAdapter } from '@inversifyjs/grpc-js';
import { type Logger } from '@inversifyjs/logger';
import { callGrpcUnary, readGrpcErrorDetails } from '@pimiento/backend-grpc';
import { TaxCalculationInputPort } from '@pimiento/backend-tax-application';
import {
  type CalculateTaxesRequest,
  type CalculateTaxesResponse,
  TaxCalculationServiceClient,
  TaxErrorReason,
  type TaxableItem as TaxableItemMessage,
  taxErrorDomain,
} from '@pimiento/backend-tax-grpc';
import { Container } from 'inversify';

import { TaxGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/TaxGrpcErrorFilter.js';
import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { TaxCalculationGrpcFixtures } from '../fixtures/TaxCalculationGrpcFixtures.js';
import { TaxCalculationGrpcService } from './TaxCalculationGrpcService.js';

const DEADLINE_MILLISECONDS: number = 5000;

describe(TaxCalculationGrpcService, () => {
  let taxCalculationInputPortMock: Mocked<
    Pick<TaxCalculationInputPort, 'calculate'>
  >;
  let loggerMock: Mocked<Logger>;
  let server: Server;
  let client: TaxCalculationServiceClient;

  beforeAll(async () => {
    taxCalculationInputPortMock = { calculate: vitest.fn() };
    loggerMock = {
      debug: vitest.fn(),
      error: vitest.fn(),
      info: vitest.fn(),
    } as Partial<Mocked<Logger>> as Mocked<Logger>;

    const container: Container = new Container();

    container.bind(loggerServiceIdentifier).toConstantValue(loggerMock);
    container
      .bind(TaxCalculationInputPort)
      .toConstantValue(
        taxCalculationInputPortMock as unknown as TaxCalculationInputPort,
      );
    container.bind(TaxGrpcErrorFilter).toSelf().inSingletonScope();
    container.bind(TaxCalculationGrpcService).toSelf().inSingletonScope();

    server = await new InversifyGrpcJsAdapter(container, {
      logger: loggerMock,
    }).build();

    const port: number = await promisify(server.bindAsync.bind(server))(
      '127.0.0.1:0',
      ServerCredentials.createInsecure(),
    );

    client = new TaxCalculationServiceClient(
      `127.0.0.1:${port.toString()}`,
      credentials.createInsecure(),
    );
  });

  afterAll(() => {
    client.close();
    server.forceShutdown();
  });

  describe('.calculate', () => {
    describe('having a valid order', () => {
      describe('when called by a client', () => {
        let result: unknown;

        beforeAll(async () => {
          taxCalculationInputPortMock.calculate.mockResolvedValueOnce(
            TaxCalculationGrpcFixtures.calculation,
          );

          result = await callGrpcUnary<
            CalculateTaxesRequest,
            CalculateTaxesResponse
          >(
            client.calculate.bind(client),
            TaxCalculationGrpcFixtures.request,
            DEADLINE_MILLISECONDS,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxCalculationInputPort.calculate()', () => {
          expect(
            taxCalculationInputPortMock.calculate,
          ).toHaveBeenCalledExactlyOnceWith(
            TaxCalculationGrpcFixtures.request.storeId,
            TaxCalculationGrpcFixtures.order,
          );
        });

        it('should answer the calculation', () => {
          expect(result).toStrictEqual(TaxCalculationGrpcFixtures.response);
        });
      });
    });

    describe('having an item without a supply', () => {
      describe('when called by a client', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await callGrpcUnary<CalculateTaxesRequest, CalculateTaxesResponse>(
              client.calculate.bind(client),
              {
                ...TaxCalculationGrpcFixtures.request,
                items: TaxCalculationGrpcFixtures.request.items.map(
                  (item: TaxableItemMessage): TaxableItemMessage => ({
                    ...item,
                    supply: undefined,
                  }),
                ),
              },
              DEADLINE_MILLISECONDS,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call taxCalculationInputPort.calculate()', () => {
          expect(taxCalculationInputPortMock.calculate).not.toHaveBeenCalled();
        });

        it('should answer INVALID_ARGUMENT with its reason', () => {
          expect(thrown).toMatchObject({
            code: GrpcStatusCode.INVALID_ARGUMENT,
          });
          expect(
            readGrpcErrorDetails((thrown as ServiceError).metadata),
          ).toMatchObject({
            domain: taxErrorDomain,
            reason: TaxErrorReason.INVALID_TAXABLE_ORDER,
          });
        });
      });
    });
  });
});

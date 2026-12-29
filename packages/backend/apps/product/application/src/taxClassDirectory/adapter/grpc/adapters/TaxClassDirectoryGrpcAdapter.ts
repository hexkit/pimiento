import 'reflect-metadata';

import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindManyTaxClassResponse,
  type TaxClass,
  type TaxClassFindQuery,
  TaxClassServiceClient,
} from '@pimiento/backend-tax-grpc';
import { inject, injectable } from 'inversify';

import { TaxClassDirectoryUnavailableError } from '../../../application/models/TaxClassDirectoryUnavailableError.js';
import { type TaxClassDirectoryOutputPort } from '../../../application/ports/TaxClassDirectoryOutputPort.js';

const FIND_DEADLINE_MILLISECONDS: number = 5000;

@injectable()
export class TaxClassDirectoryGrpcAdapter implements TaxClassDirectoryOutputPort {
  readonly #taxClassServiceClient: TaxClassServiceClient;

  constructor(
    @inject(TaxClassServiceClient)
    taxClassServiceClient: TaxClassServiceClient,
  ) {
    this.#taxClassServiceClient = taxClassServiceClient;
  }

  public async findExisting(
    storeId: string,
    ids: readonly string[],
  ): Promise<string[]> {
    if (ids.length === 0) {
      return [];
    }

    let response: FindManyTaxClassResponse;

    try {
      response = await callGrpcUnary<
        TaxClassFindQuery,
        FindManyTaxClassResponse
      >(
        this.#taxClassServiceClient.findMany.bind(this.#taxClassServiceClient),
        { filters: { ids: [...ids], storeIds: [storeId] } },
        FIND_DEADLINE_MILLISECONDS,
      );
    } catch (error: unknown) {
      throw new TaxClassDirectoryUnavailableError(error);
    }

    return response.taxClasses.map((taxClass: TaxClass): string => taxClass.id);
  }
}

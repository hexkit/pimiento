import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type TaxClass,
  type TaxClassFindQuery,
  TaxClassManagementInputPort,
  type TaxClassToCreate,
} from '@pimiento/backend-tax-application';
import {
  type CreateManyTaxClassRequest,
  type CreateManyTaxClassResponse,
  type CreateTaxClass,
  type DeleteManyTaxClassRequest,
  type DeleteManyTaxClassResponse,
  type FindManyTaxClassResponse,
  type FindOneTaxClassResponse,
  type TaxClassFindQuery as TaxClassFindQueryMessage,
  TaxClassServiceService,
  type UpdateTaxClassRequest,
  type UpdateTaxClassResponse,
} from '@pimiento/backend-tax-grpc';
import { inject } from 'inversify';

import { TaxGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/TaxGrpcErrorFilter.js';
import { readPagination } from '../../../../messages/adapter/grpc/calculations/readPagination.js';
import { buildTaxClassMessage } from '../calculations/buildTaxClassMessage.js';

@Service(TaxClassServiceService)
@UseErrorFilter(TaxGrpcErrorFilter)
export class TaxClassGrpcService {
  readonly #taxClassManagementInputPort: TaxClassManagementInputPort;

  constructor(
    @inject(TaxClassManagementInputPort)
    taxClassManagementInputPort: TaxClassManagementInputPort,
  ) {
    this.#taxClassManagementInputPort = taxClassManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyTaxClassRequest;
  }): Promise<CreateManyTaxClassResponse> {
    const taxClasses: TaxClass[] =
      await this.#taxClassManagementInputPort.createMany(
        call.request.storeId,
        call.request.taxClasses.map(
          (message: CreateTaxClass): TaxClassToCreate => ({
            name: message.name,
          }),
        ),
      );

    return { taxClasses: taxClasses.map(buildTaxClassMessage) };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyTaxClassRequest;
  }): Promise<DeleteManyTaxClassResponse> {
    await this.#taxClassManagementInputPort.deleteMany({
      ids: call.request.ids,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: TaxClassFindQueryMessage;
  }): Promise<FindManyTaxClassResponse> {
    const taxClasses: TaxClass[] =
      await this.#taxClassManagementInputPort.findMany(
        this.#toTaxClassFindQuery(call.request),
      );

    return { taxClasses: taxClasses.map(buildTaxClassMessage) };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: TaxClassFindQueryMessage;
  }): Promise<FindOneTaxClassResponse> {
    const taxClass: TaxClass | null =
      await this.#taxClassManagementInputPort.findOne(
        this.#toTaxClassFindQuery(call.request),
      );

    return taxClass === null
      ? {}
      : { taxClass: buildTaxClassMessage(taxClass) };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateTaxClassRequest;
  }): Promise<UpdateTaxClassResponse> {
    const taxClass: TaxClass = await this.#taxClassManagementInputPort.update({
      id: call.request.id,
      name: call.request.name,
      storeId: call.request.storeId,
    });

    return { taxClass: buildTaxClassMessage(taxClass) };
  }

  #toTaxClassFindQuery(query: TaxClassFindQueryMessage): TaxClassFindQuery {
    return {
      filters: {
        ids: readRepeatedFilter(query.filters?.ids),
        nameLike: query.filters?.nameLike,
        storeIds: readRepeatedFilter(query.filters?.storeIds),
      },
      pagination: readPagination(query.pagination),
    };
  }
}

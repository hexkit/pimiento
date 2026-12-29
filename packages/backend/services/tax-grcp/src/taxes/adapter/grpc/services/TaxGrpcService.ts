import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type Tax,
  type TaxFindQuery,
  TaxInvalidError,
  TaxManagementInputPort,
  type TaxToCreate,
  type UpdateTaxCommand,
} from '@pimiento/backend-tax-application';
import {
  type CreateManyTaxRequest,
  type CreateManyTaxResponse,
  type DeleteManyTaxRequest,
  type DeleteManyTaxResponse,
  type FindManyTaxResponse,
  type FindOneTaxResponse,
  type TaxFindQuery as TaxFindQueryMessage,
  TaxServiceService,
  type UpdateTaxRequest,
  type UpdateTaxResponse,
} from '@pimiento/backend-tax-grpc';
import { inject } from 'inversify';

import { TaxGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/TaxGrpcErrorFilter.js';
import { readEnumMessage } from '../../../../messages/adapter/grpc/calculations/readEnumMessage.js';
import { readPagination } from '../../../../messages/adapter/grpc/calculations/readPagination.js';
import { readTaxMessage } from '../../../../messages/adapter/grpc/calculations/readTaxMessage.js';
import { TAX_PLACE_MESSAGES } from '../../../../taxConditions/adapter/grpc/data/taxPlaceMessages.js';
import { buildTaxMessage } from '../calculations/buildTaxMessage.js';
import { readTaxRelation } from '../calculations/readTaxRelation.js';
import { readTaxRounding } from '../calculations/readTaxRounding.js';
import { readTaxToCreate } from '../calculations/readTaxToCreate.js';
import { TAX_EFFECT_MESSAGES } from '../data/taxEffectMessages.js';

@Service(TaxServiceService)
@UseErrorFilter(TaxGrpcErrorFilter)
export class TaxGrpcService {
  readonly #taxManagementInputPort: TaxManagementInputPort;

  constructor(
    @inject(TaxManagementInputPort)
    taxManagementInputPort: TaxManagementInputPort,
  ) {
    this.#taxManagementInputPort = taxManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyTaxRequest;
  }): Promise<CreateManyTaxResponse> {
    const taxes: Tax[] = await this.#taxManagementInputPort.createMany(
      call.request.storeId,
      readTaxMessage(
        (): TaxToCreate[] => call.request.taxes.map(readTaxToCreate),
        TaxInvalidError,
      ),
    );

    return { taxes: taxes.map(buildTaxMessage) };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyTaxRequest;
  }): Promise<DeleteManyTaxResponse> {
    await this.#taxManagementInputPort.deleteMany({
      ids: call.request.ids,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: TaxFindQueryMessage;
  }): Promise<FindManyTaxResponse> {
    const taxes: Tax[] = await this.#taxManagementInputPort.findMany(
      this.#toTaxFindQuery(call.request),
    );

    return { taxes: taxes.map(buildTaxMessage) };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: TaxFindQueryMessage;
  }): Promise<FindOneTaxResponse> {
    const tax: Tax | null = await this.#taxManagementInputPort.findOne(
      this.#toTaxFindQuery(call.request),
    );

    return tax === null ? {} : { tax: buildTaxMessage(tax) };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateTaxRequest;
  }): Promise<UpdateTaxResponse> {
    const tax: Tax = await this.#taxManagementInputPort.update(
      readTaxMessage(
        (): UpdateTaxCommand => ({
          effect:
            call.request.effect === undefined
              ? undefined
              : readEnumMessage(TAX_EFFECT_MESSAGES, call.request.effect),
          id: call.request.id,
          isNeverIncluded: call.request.neverIncluded,
          name: call.request.name,
          place:
            call.request.place === undefined
              ? undefined
              : readEnumMessage(TAX_PLACE_MESSAGES, call.request.place),
          relations: call.request.relations?.values.map(readTaxRelation),
          rounding:
            call.request.rounding === undefined
              ? undefined
              : readTaxRounding(call.request.rounding),
          storeId: call.request.storeId,
          taxZoneId: call.request.taxZoneId,
        }),
        TaxInvalidError,
      ),
    );

    return { tax: buildTaxMessage(tax) };
  }

  #toTaxFindQuery(query: TaxFindQueryMessage): TaxFindQuery {
    return {
      filters: {
        ids: readRepeatedFilter(query.filters?.ids),
        nameLike: query.filters?.nameLike,
        storeIds: readRepeatedFilter(query.filters?.storeIds),
        taxZoneIds: readRepeatedFilter(query.filters?.taxZoneIds),
      },
      pagination: readPagination(query.pagination),
    };
  }
}

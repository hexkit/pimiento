import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type TaxZone,
  type TaxZoneFindQuery,
  TaxZoneInvalidError,
  TaxZoneManagementInputPort,
  type TaxZoneToCreate,
  type UpdateTaxZoneCommand,
} from '@pimiento/backend-tax-application';
import {
  type CreateManyTaxZoneRequest,
  type CreateManyTaxZoneResponse,
  type DeleteManyTaxZoneRequest,
  type DeleteManyTaxZoneResponse,
  type FindManyTaxZoneResponse,
  type FindOneTaxZoneResponse,
  type TaxZoneFindQuery as TaxZoneFindQueryMessage,
  TaxZoneServiceService,
  type UpdateTaxZoneRequest,
  type UpdateTaxZoneResponse,
} from '@pimiento/backend-tax-grpc';
import { inject } from 'inversify';

import { TaxGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/TaxGrpcErrorFilter.js';
import { readPagination } from '../../../../messages/adapter/grpc/calculations/readPagination.js';
import { readTaxMessage } from '../../../../messages/adapter/grpc/calculations/readTaxMessage.js';
import { buildTaxZoneMessage } from '../calculations/buildTaxZoneMessage.js';
import { readTaxZoneArea } from '../calculations/readTaxZoneArea.js';
import { readTaxZoneToCreate } from '../calculations/readTaxZoneToCreate.js';

@Service(TaxZoneServiceService)
@UseErrorFilter(TaxGrpcErrorFilter)
export class TaxZoneGrpcService {
  readonly #taxZoneManagementInputPort: TaxZoneManagementInputPort;

  constructor(
    @inject(TaxZoneManagementInputPort)
    taxZoneManagementInputPort: TaxZoneManagementInputPort,
  ) {
    this.#taxZoneManagementInputPort = taxZoneManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyTaxZoneRequest;
  }): Promise<CreateManyTaxZoneResponse> {
    const taxZones: TaxZone[] =
      await this.#taxZoneManagementInputPort.createMany(
        call.request.storeId,
        readTaxMessage(
          (): TaxZoneToCreate[] =>
            call.request.taxZones.map(readTaxZoneToCreate),
          TaxZoneInvalidError,
        ),
      );

    return { taxZones: taxZones.map(buildTaxZoneMessage) };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyTaxZoneRequest;
  }): Promise<DeleteManyTaxZoneResponse> {
    await this.#taxZoneManagementInputPort.deleteMany({
      ids: call.request.ids,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: TaxZoneFindQueryMessage;
  }): Promise<FindManyTaxZoneResponse> {
    const taxZones: TaxZone[] = await this.#taxZoneManagementInputPort.findMany(
      this.#toTaxZoneFindQuery(call.request),
    );

    return { taxZones: taxZones.map(buildTaxZoneMessage) };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: TaxZoneFindQueryMessage;
  }): Promise<FindOneTaxZoneResponse> {
    const taxZone: TaxZone | null =
      await this.#taxZoneManagementInputPort.findOne(
        this.#toTaxZoneFindQuery(call.request),
      );

    return taxZone === null ? {} : { taxZone: buildTaxZoneMessage(taxZone) };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateTaxZoneRequest;
  }): Promise<UpdateTaxZoneResponse> {
    const taxZone: TaxZone = await this.#taxZoneManagementInputPort.update(
      readTaxMessage(
        (): UpdateTaxZoneCommand => ({
          areas: call.request.areas?.values.map(readTaxZoneArea),
          id: call.request.id,
          name: call.request.name,
          storeId: call.request.storeId,
        }),
        TaxZoneInvalidError,
      ),
    );

    return { taxZone: buildTaxZoneMessage(taxZone) };
  }

  #toTaxZoneFindQuery(query: TaxZoneFindQueryMessage): TaxZoneFindQuery {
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

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type TaxRequirement,
  type TaxRequirementFindQuery,
  TaxRequirementInvalidError,
  TaxRequirementManagementInputPort,
  type TaxRequirementToCreate,
  type UpdateTaxRequirementCommand,
} from '@pimiento/backend-tax-application';
import {
  type CreateManyTaxRequirementRequest,
  type CreateManyTaxRequirementResponse,
  type DeleteManyTaxRequirementRequest,
  type DeleteManyTaxRequirementResponse,
  type FindManyTaxRequirementResponse,
  type FindOneTaxRequirementResponse,
  type TaxRequirementFindQuery as TaxRequirementFindQueryMessage,
  TaxRequirementServiceService,
  type UpdateTaxRequirementRequest,
  type UpdateTaxRequirementResponse,
} from '@pimiento/backend-tax-grpc';
import { inject } from 'inversify';

import { TaxGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/TaxGrpcErrorFilter.js';
import { readPagination } from '../../../../messages/adapter/grpc/calculations/readPagination.js';
import { readTaxMessage } from '../../../../messages/adapter/grpc/calculations/readTaxMessage.js';
import { buildTaxRequirementMessage } from '../calculations/buildTaxRequirementMessage.js';
import { readTaxRequirementStep } from '../calculations/readTaxRequirementStep.js';
import { readTaxRequirementToCreate } from '../calculations/readTaxRequirementToCreate.js';

@Service(TaxRequirementServiceService)
@UseErrorFilter(TaxGrpcErrorFilter)
export class TaxRequirementGrpcService {
  readonly #taxRequirementManagementInputPort: TaxRequirementManagementInputPort;

  constructor(
    @inject(TaxRequirementManagementInputPort)
    taxRequirementManagementInputPort: TaxRequirementManagementInputPort,
  ) {
    this.#taxRequirementManagementInputPort = taxRequirementManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyTaxRequirementRequest;
  }): Promise<CreateManyTaxRequirementResponse> {
    const taxRequirements: TaxRequirement[] =
      await this.#taxRequirementManagementInputPort.createMany(
        call.request.storeId,
        readTaxMessage(
          (): TaxRequirementToCreate[] =>
            call.request.taxRequirements.map(readTaxRequirementToCreate),
          TaxRequirementInvalidError,
        ),
      );

    return { taxRequirements: taxRequirements.map(buildTaxRequirementMessage) };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyTaxRequirementRequest;
  }): Promise<DeleteManyTaxRequirementResponse> {
    await this.#taxRequirementManagementInputPort.deleteMany({
      ids: call.request.ids,
      storeId: call.request.storeId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: TaxRequirementFindQueryMessage;
  }): Promise<FindManyTaxRequirementResponse> {
    const taxRequirements: TaxRequirement[] =
      await this.#taxRequirementManagementInputPort.findMany(
        this.#toTaxRequirementFindQuery(call.request),
      );

    return { taxRequirements: taxRequirements.map(buildTaxRequirementMessage) };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: TaxRequirementFindQueryMessage;
  }): Promise<FindOneTaxRequirementResponse> {
    const taxRequirement: TaxRequirement | null =
      await this.#taxRequirementManagementInputPort.findOne(
        this.#toTaxRequirementFindQuery(call.request),
      );

    return taxRequirement === null
      ? {}
      : { taxRequirement: buildTaxRequirementMessage(taxRequirement) };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateTaxRequirementRequest;
  }): Promise<UpdateTaxRequirementResponse> {
    const taxRequirement: TaxRequirement =
      await this.#taxRequirementManagementInputPort.update(
        readTaxMessage(
          (): UpdateTaxRequirementCommand => ({
            id: call.request.id,
            name: call.request.name,
            steps: call.request.steps?.values.map(readTaxRequirementStep),
            storeId: call.request.storeId,
          }),
          TaxRequirementInvalidError,
        ),
      );

    return { taxRequirement: buildTaxRequirementMessage(taxRequirement) };
  }

  #toTaxRequirementFindQuery(
    query: TaxRequirementFindQueryMessage,
  ): TaxRequirementFindQuery {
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

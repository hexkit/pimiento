import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type TaxRule,
  type TaxRuleFindQuery,
  TaxRuleInvalidError,
  TaxRuleManagementInputPort,
  type TaxRuleToCreate,
  type UpdateTaxRuleCommand,
} from '@pimiento/backend-tax-application';
import {
  type CreateManyTaxRuleRequest,
  type CreateManyTaxRuleResponse,
  type DeleteManyTaxRuleRequest,
  type DeleteManyTaxRuleResponse,
  type FindManyTaxRuleResponse,
  type FindOneTaxRuleResponse,
  type TaxRuleFindQuery as TaxRuleFindQueryMessage,
  TaxRuleServiceService,
  type UpdateTaxRuleRequest,
  type UpdateTaxRuleResponse,
} from '@pimiento/backend-tax-grpc';
import { inject } from 'inversify';

import { TaxGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/TaxGrpcErrorFilter.js';
import { readPagination } from '../../../../messages/adapter/grpc/calculations/readPagination.js';
import { readTaxMessage } from '../../../../messages/adapter/grpc/calculations/readTaxMessage.js';
import { buildTaxRuleMessage } from '../calculations/buildTaxRuleMessage.js';
import { readTaxRuleMatch } from '../calculations/readTaxRuleMatch.js';
import { readTaxRuleToCreate } from '../calculations/readTaxRuleToCreate.js';
import { readTaxRuleValidity } from '../calculations/readTaxRuleValidity.js';
import { readTaxTreatment } from '../calculations/readTaxTreatment.js';

@Service(TaxRuleServiceService)
@UseErrorFilter(TaxGrpcErrorFilter)
export class TaxRuleGrpcService {
  readonly #taxRuleManagementInputPort: TaxRuleManagementInputPort;

  constructor(
    @inject(TaxRuleManagementInputPort)
    taxRuleManagementInputPort: TaxRuleManagementInputPort,
  ) {
    this.#taxRuleManagementInputPort = taxRuleManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyTaxRuleRequest;
  }): Promise<CreateManyTaxRuleResponse> {
    const taxRules: TaxRule[] =
      await this.#taxRuleManagementInputPort.createMany(
        call.request.storeId,
        readTaxMessage(
          (): TaxRuleToCreate[] =>
            call.request.taxRules.map(readTaxRuleToCreate),
          TaxRuleInvalidError,
        ),
      );

    return { taxRules: taxRules.map(buildTaxRuleMessage) };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyTaxRuleRequest;
  }): Promise<DeleteManyTaxRuleResponse> {
    await this.#taxRuleManagementInputPort.deleteMany({
      ids: call.request.ids,
      storeId: call.request.storeId,
      taxId: call.request.taxId,
    });

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: TaxRuleFindQueryMessage;
  }): Promise<FindManyTaxRuleResponse> {
    const taxRules: TaxRule[] = await this.#taxRuleManagementInputPort.findMany(
      this.#toTaxRuleFindQuery(call.request),
    );

    return { taxRules: taxRules.map(buildTaxRuleMessage) };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: TaxRuleFindQueryMessage;
  }): Promise<FindOneTaxRuleResponse> {
    const taxRule: TaxRule | null =
      await this.#taxRuleManagementInputPort.findOne(
        this.#toTaxRuleFindQuery(call.request),
      );

    return taxRule === null ? {} : { taxRule: buildTaxRuleMessage(taxRule) };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateTaxRuleRequest;
  }): Promise<UpdateTaxRuleResponse> {
    const taxRule: TaxRule = await this.#taxRuleManagementInputPort.update(
      readTaxMessage(
        (): UpdateTaxRuleCommand => ({
          id: call.request.id,
          match:
            call.request.match === undefined
              ? undefined
              : readTaxRuleMatch(call.request.match),
          name: call.request.name,
          rank: call.request.rank,
          storeId: call.request.storeId,
          taxId: call.request.taxId,
          treatment:
            call.request.treatment === undefined
              ? undefined
              : readTaxTreatment(call.request.treatment),
          validity:
            call.request.validity === undefined
              ? undefined
              : readTaxRuleValidity(call.request.validity),
        }),
        TaxRuleInvalidError,
      ),
    );

    return { taxRule: buildTaxRuleMessage(taxRule) };
  }

  #toTaxRuleFindQuery(query: TaxRuleFindQueryMessage): TaxRuleFindQuery {
    return {
      filters: {
        ids: readRepeatedFilter(query.filters?.ids),
        storeIds: readRepeatedFilter(query.filters?.storeIds),
        taxIds: readRepeatedFilter(query.filters?.taxIds),
      },
      pagination: readPagination(query.pagination),
    };
  }
}

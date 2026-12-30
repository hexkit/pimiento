import { errors } from '@elastic/elasticsearch';

type ResponseErrorMeta = ConstructorParameters<typeof errors.ResponseError>[0];

export class ElasticsearchErrorFixtures {
  public static get indexAlreadyExists(): errors.ResponseError {
    return new errors.ResponseError({
      body: { error: { type: 'resource_already_exists_exception' } },
      statusCode: 400,
    } as Partial<ResponseErrorMeta> as ResponseErrorMeta);
  }

  public static withStatusCode(statusCode: number): errors.ResponseError {
    return new errors.ResponseError({
      body: { error: { type: 'fixture_exception' } },
      statusCode,
    } as Partial<ResponseErrorMeta> as ResponseErrorMeta);
  }
}

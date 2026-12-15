import { type HttpApiForwarding } from '../../http/models/HttpApiForwarding.ts';

export interface WebEnvironment {
  httpApiForwarding: HttpApiForwarding | undefined;
  httpApiUrl: string;
  publicHttpApiUrl: string;
  redisUrl: string;
}

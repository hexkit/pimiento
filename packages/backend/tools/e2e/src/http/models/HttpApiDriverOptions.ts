import { type HttpApiForwarding } from './HttpApiForwarding.js';

export interface HttpApiDriverOptions {
  forwarding: HttpApiForwarding | undefined;
  httpApiUrl: string;
}

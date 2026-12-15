import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

export type UserFormFailureCode = HttpApiFailureCode | 'password-mismatch';

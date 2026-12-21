import { type Problem } from './generated/v1/schemas.js';

export { openApiObject as httpOpenApiObject } from './generated/v1/openApiObject.js';
export type {
  Authentication,
  EmailVerification,
  EmailVerificationRequest,
  IdTokenCredentials,
  OAuthIdentity,
  PasswordCredentials,
  PasswordReset,
  PasswordResetRequest,
  Problem,
  Store,
  StoreCreation,
  StoreManager,
  StoreManagerList,
  StorePage,
  StoreUpdate,
  User,
  UserPage,
} from './generated/v1/schemas.js';

export type ProblemCode = Problem['code'];

import { type ClientOptions } from '@grpc/grpc-js';

const MAXIMUM_PUBLISHED_PRODUCT_ANSWER_BYTES: number = 16_777_216;

export const publishedProductGrpcClientOptions: ClientOptions = {
  'grpc.max_receive_message_length': MAXIMUM_PUBLISHED_PRODUCT_ANSWER_BYTES,
};

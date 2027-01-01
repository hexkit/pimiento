import { type ClientOptions } from '@grpc/grpc-js';

const MAXIMUM_CART_ANSWER_BYTES: number = 16_777_216;

export const cartGrpcClientOptions: ClientOptions = {
  'grpc.max_receive_message_length': MAXIMUM_CART_ANSWER_BYTES,
};

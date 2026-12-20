import {
  type Amqp1Dot0HandlerErrorOutcome,
  type Amqp1Dot0ReceiverOptions,
  type Amqp1Dot0Serializer,
} from '@inversifyjs/framework-cqrs-amqp/v1Dot0';

export interface AmqpContainerModuleOptions {
  readonly handlerErrorOutcome?: Amqp1Dot0HandlerErrorOutcome;
  readonly listenersEnabled?: boolean;
  readonly receiverOptions?: Amqp1Dot0ReceiverOptions;
  readonly serializers?: ReadonlyMap<string, Amqp1Dot0Serializer>;
}

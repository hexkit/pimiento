import {
  type HandlerConfig,
  type TransportProvider,
  type TransportProviderConfig,
} from '@inversifyjs/framework-cqrs';
import {
  Amqp1Dot0TransportDeclaration,
  type Amqp1Dot0TransportParams,
} from '@inversifyjs/framework-cqrs-amqp/v1Dot0';

export interface RecordedSend {
  message: object;
  params: Amqp1Dot0TransportParams;
}

export class RecordingAmqpTransportProvider implements TransportProvider<Amqp1Dot0TransportParams> {
  public readonly handlerConfigs: HandlerConfig[] = [];
  public readonly sends: RecordedSend[] = [];

  readonly #identifier: symbol = new Amqp1Dot0TransportDeclaration({
    address: 'recording',
    connectionIdentifier: 'recording',
  }).identifier;

  public getConfigList(): Iterable<
    TransportProviderConfig<Amqp1Dot0TransportParams>
  > {
    return this.handlerConfigs.map(
      (
        handlerConfig: HandlerConfig,
      ): TransportProviderConfig<Amqp1Dot0TransportParams> => {
        const declaration: Amqp1Dot0TransportDeclaration =
          handlerConfig.transport as Amqp1Dot0TransportDeclaration;

        return {
          params: {
            address: declaration.address,
            connectionIdentifier: declaration.connectionIdentifier,
          },
          type: handlerConfig.message.type,
        };
      },
    );
  }

  public getIdentifier(): symbol {
    return this.#identifier;
  }

  public async initialize(
    _container: unknown,
    configList: Iterable<HandlerConfig>,
  ): Promise<void> {
    this.handlerConfigs.push(...configList);
  }

  public async send(
    message: object,
    params: Amqp1Dot0TransportParams,
  ): Promise<void> {
    this.sends.push({ message, params });
  }
}

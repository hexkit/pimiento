import {
  type MessageRouteConfig,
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
  public readonly messageRouteConfigs: MessageRouteConfig[] = [];
  public readonly sends: RecordedSend[] = [];

  readonly #identifier: symbol = new Amqp1Dot0TransportDeclaration({
    address: 'recording',
    connectionIdentifier: 'recording',
  }).identifier;

  public getConfigList(): Iterable<
    TransportProviderConfig<Amqp1Dot0TransportParams>
  > {
    return this.messageRouteConfigs.map(
      (
        messageRouteConfig: MessageRouteConfig,
      ): TransportProviderConfig<Amqp1Dot0TransportParams> => {
        const declaration: Amqp1Dot0TransportDeclaration =
          messageRouteConfig.transport as Amqp1Dot0TransportDeclaration;

        return {
          params: {
            address: declaration.address,
            connectionIdentifier: declaration.connectionIdentifier,
          },
          type: messageRouteConfig.message.type,
        };
      },
    );
  }

  public getIdentifier(): symbol {
    return this.#identifier;
  }

  public async initialize(
    _container: unknown,
    _configList: unknown,
    messageRouteConfigList: Iterable<MessageRouteConfig>,
  ): Promise<void> {
    this.messageRouteConfigs.push(...messageRouteConfigList);
  }

  public async send(
    message: object,
    params: Amqp1Dot0TransportParams,
  ): Promise<void> {
    this.sends.push({ message, params });
  }
}

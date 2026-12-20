import {
  Amqp1Dot0JsonSerializer,
  type Amqp1Dot0Message,
  type Amqp1Dot0Serializer,
} from '@inversifyjs/framework-cqrs-amqp/v1Dot0';

const jsonSerializer: Amqp1Dot0JsonSerializer = new Amqp1Dot0JsonSerializer();

export function buildSubjectJsonSerializer(
  subject: string,
): Amqp1Dot0Serializer {
  return {
    serialize: (message: object): Amqp1Dot0Message => {
      const jsonMessage: Amqp1Dot0Message = jsonSerializer.serialize(message);

      return {
        ...jsonMessage,
        properties: { ...jsonMessage.properties, subject },
      };
    },
  };
}

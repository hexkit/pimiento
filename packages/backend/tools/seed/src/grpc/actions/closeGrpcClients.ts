import { type Client } from '@grpc/grpc-js';

import { type GrpcClients } from '../models/GrpcClients.js';

export function closeGrpcClients(grpcClients: GrpcClients): void {
  const clients: Client[] = Object.values<Client>({ ...grpcClients });

  for (const client of clients) {
    client.close();
  }
}

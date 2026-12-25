import { beforeAll, describe, expect, it, type Mock, vitest } from 'vitest';

import { type GrpcClients } from '../models/GrpcClients.js';
import { closeGrpcClients } from './closeGrpcClients.js';

describe(closeGrpcClients, () => {
  describe('when called', () => {
    let closeStoreMock: Mock;
    let closeUserMock: Mock;

    beforeAll(() => {
      closeStoreMock = vitest.fn();
      closeUserMock = vitest.fn();

      closeGrpcClients({
        store: { close: closeStoreMock },
        user: { close: closeUserMock },
      } as unknown as GrpcClients);
    });

    it('should close every client', () => {
      expect(closeStoreMock).toHaveBeenCalledExactlyOnceWith();
      expect(closeUserMock).toHaveBeenCalledExactlyOnceWith();
    });
  });
});

import { describe, expect, it } from 'vitest';

import { commandBusIdentifier } from './commandBusIdentifier.js';
import { eventBusIdentifier } from './eventBusIdentifier.js';
import { queryBusIdentifier } from './queryBusIdentifier.js';

describe('the process command bus', () => {
  describe('when read', () => {
    it('should identify the process command bus', () => {
      expect(commandBusIdentifier).toBe(Symbol.for('pimiento.CommandBus'));
    });
  });
});

describe('the process query bus', () => {
  describe('when read', () => {
    it('should identify the process query bus', () => {
      expect(queryBusIdentifier).toBe(Symbol.for('pimiento.QueryBus'));
    });
  });
});

describe('the process event bus', () => {
  describe('when read', () => {
    it('should identify the process event bus', () => {
      expect(eventBusIdentifier).toBe(Symbol.for('pimiento.EventBus'));
    });
  });
});

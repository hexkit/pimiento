import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ProblemHttpErrorFilter } from '../../http/filters/ProblemHttpErrorFilter.js';

export class ProblemHttpContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ProblemHttpErrorFilter).toSelf().inSingletonScope();
    });
  }
}

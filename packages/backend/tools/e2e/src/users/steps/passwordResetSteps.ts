import { Given, Then, When } from '@cucumber/cucumber';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { receiveAccountMail } from '../actions/receiveAccountMail.js';
import { requestPasswordReset } from '../actions/requestPasswordReset.js';
import { resetPassword } from '../actions/resetPassword.js';
import {
  passwordResetOperation,
  passwordResetRequestOperation,
} from '../data/userHttpOperations.js';

const PASSWORD_RESET_REQUEST_ACCEPTED_STATUS: number = 202;
const PASSWORD_RESET_STATUS: number = 204;

When(
  '{string} asks for a password reset',
  async function (this: E2eWorld, name: string): Promise<void> {
    await requestPasswordReset(this, name);
  },
);

Given(
  '{string} asked for a password reset',
  async function (this: E2eWorld, name: string): Promise<void> {
    assertStatus(
      await requestPasswordReset(this, name),
      PASSWORD_RESET_REQUEST_ACCEPTED_STATUS,
    );
    await receiveAccountMail(this, name, 'passwordResetMail');
  },
);

Then(
  'the password reset request of {string} is accepted',
  function (this: E2eWorld, name: string): void {
    assertStatus(
      this.requireResponse(passwordResetRequestOperation, name),
      PASSWORD_RESET_REQUEST_ACCEPTED_STATUS,
    );
  },
);

Then(
  '{string} receives a password reset mail',
  async function (this: E2eWorld, name: string): Promise<void> {
    await receiveAccountMail(this, name, 'passwordResetMail');
  },
);

When(
  '{string} resets the password to {string} with the link in the mail',
  async function (
    this: E2eWorld,
    name: string,
    password: string,
  ): Promise<void> {
    await resetPassword(this, name, password);
  },
);

Given(
  '{string} reset the password to {string} with the link in the mail',
  async function (
    this: E2eWorld,
    name: string,
    password: string,
  ): Promise<void> {
    assertStatus(
      await resetPassword(this, name, password),
      PASSWORD_RESET_STATUS,
    );
  },
);

Then(
  'the password of {string} is reset',
  function (this: E2eWorld, name: string): void {
    assertStatus(
      this.requireResponse(passwordResetOperation, name),
      PASSWORD_RESET_STATUS,
    );
  },
);

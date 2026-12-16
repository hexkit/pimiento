import { Given, Then, When } from '@cucumber/cucumber';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { findOrRecordShopper } from '../actions/findOrRecordShopper.js';
import { receiveAccountMail } from '../actions/receiveAccountMail.js';
import { signUpWithPassword } from '../actions/signUpWithPassword.js';
import { verifyEmail } from '../actions/verifyEmail.js';
import { assertMemberAccount } from '../assertions/assertMemberAccount.js';
import {
  emailVerificationOperation,
  signUpWithPasswordOperation,
} from '../data/userHttpOperations.js';
import { type ScenarioShopper } from '../models/ScenarioShopper.js';

const SIGNED_UP_STATUS: number = 201;
const EMAIL_VERIFIED_STATUS: number = 204;

When(
  '{string} signs up with password {string}',
  async function (
    this: E2eWorld,
    name: string,
    password: string,
  ): Promise<void> {
    const shopper: ScenarioShopper = findOrRecordShopper(this, name);

    await signUpWithPassword(this, name, { email: shopper.email, password });
  },
);

When(
  '{string} signs up with the email of {string} and password {string}',
  async function (
    this: E2eWorld,
    name: string,
    emailOwnerName: string,
    password: string,
  ): Promise<void> {
    await signUpWithPassword(this, name, {
      email: this.requireShopper(emailOwnerName).email,
      password,
    });
  },
);

Given(
  '{string} signed up with password {string}',
  async function (
    this: E2eWorld,
    name: string,
    password: string,
  ): Promise<void> {
    const shopper: ScenarioShopper = findOrRecordShopper(this, name);

    assertStatus(
      await signUpWithPassword(this, name, { email: shopper.email, password }),
      SIGNED_UP_STATUS,
    );
    await receiveAccountMail(this, name, 'emailVerificationMail');
  },
);

Then(
  '{string} has an unverified member account',
  function (this: E2eWorld, name: string): void {
    const response: RecordedHttpResponse = this.requireResponse(
      signUpWithPasswordOperation,
      name,
    );

    assertStatus(response, SIGNED_UP_STATUS);
    assertMemberAccount(
      requireContractBody(response, 'User'),
      this.requireShopper(name),
      false,
    );
  },
);

Then(
  '{string} receives an email verification mail',
  async function (this: E2eWorld, name: string): Promise<void> {
    await receiveAccountMail(this, name, 'emailVerificationMail');
  },
);

When(
  '{string} verifies the email with the link in the mail',
  async function (this: E2eWorld, name: string): Promise<void> {
    await verifyEmail(this, name);
  },
);

Given(
  '{string} verified the email with the link in the mail',
  async function (this: E2eWorld, name: string): Promise<void> {
    assertStatus(await verifyEmail(this, name), EMAIL_VERIFIED_STATUS);
  },
);

Then(
  'the email of {string} is verified',
  function (this: E2eWorld, name: string): void {
    assertStatus(
      this.requireResponse(emailVerificationOperation, name),
      EMAIL_VERIFIED_STATUS,
    );
  },
);

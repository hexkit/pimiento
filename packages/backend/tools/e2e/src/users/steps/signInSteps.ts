import assert from 'node:assert/strict';

import { Given, Then, When } from '@cucumber/cucumber';
import { type User } from '@pimiento/backend-http';

import { assertProblem } from '../../http/assertions/assertProblem.js';
import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { readAccount } from '../actions/readAccount.js';
import { signInWithPassword } from '../actions/signInWithPassword.js';
import { signOut } from '../actions/signOut.js';
import { assertAdminAccount } from '../assertions/assertAdminAccount.js';
import { assertMemberAccount } from '../assertions/assertMemberAccount.js';
import {
  assertSignedIn,
  assertSignedInAsAdmin,
} from '../assertions/assertSignedIn.js';
import {
  currentUserOperation,
  signOutOperation,
} from '../data/userHttpOperations.js';

const ACCOUNT_READ_STATUS: number = 200;
const SIGNED_OUT_STATUS: number = 204;
const AUTHENTICATION_REQUIRED_STATUS: number = 401;
const AUTHENTICATION_REQUIRED_CODE: string = 'authentication-required';
const BEARER_CHALLENGE: string = 'Bearer';

When(
  '{string} signs in with password {string}',
  async function (
    this: E2eWorld,
    name: string,
    password: string,
  ): Promise<void> {
    await signInWithPassword(this, name, password);
  },
);

Given(
  '{string} signed in with password {string}',
  async function (
    this: E2eWorld,
    name: string,
    password: string,
  ): Promise<void> {
    await signInWithPassword(this, name, password);

    assertSignedIn(this, name);
  },
);

Given(
  '{string} signed in as an admin with password {string}',
  async function (
    this: E2eWorld,
    name: string,
    password: string,
  ): Promise<void> {
    await signInWithPassword(this, name, password);

    assertSignedInAsAdmin(this, name);
  },
);

Then(
  '{string} is signed in as a verified member',
  function (this: E2eWorld, name: string): void {
    assertSignedIn(this, name);
  },
);

When(
  '{string} reads the account',
  async function (this: E2eWorld, name: string): Promise<void> {
    await readAccount(this, name);
  },
);

Then(
  'the admin account of {string} is returned',
  function (this: E2eWorld, name: string): void {
    const response: RecordedHttpResponse = this.requireResponse(
      currentUserOperation,
      name,
    );

    assertStatus(response, ACCOUNT_READ_STATUS);

    const user: User = requireContractBody(response, 'User');

    assert.equal(
      user.id,
      this.resources.require('authentication', name).userId,
    );
    assertAdminAccount(user, this.requireShopper(name));
  },
);

Then(
  'the account of {string} is returned',
  function (this: E2eWorld, name: string): void {
    const response: RecordedHttpResponse = this.requireResponse(
      currentUserOperation,
      name,
    );

    assertStatus(response, ACCOUNT_READ_STATUS);

    const user: User = requireContractBody(response, 'User');

    assert.equal(
      user.id,
      this.resources.require('authentication', name).userId,
    );
    assertMemberAccount(user, this.requireShopper(name), true);
  },
);

When(
  '{string} signs out',
  async function (this: E2eWorld, name: string): Promise<void> {
    await signOut(this, name);
  },
);

Then('{string} is signed out', function (this: E2eWorld, name: string): void {
  assertStatus(this.requireResponse(signOutOperation, name), SIGNED_OUT_STATUS);
});

Then(
  'the access token of {string} no longer authenticates',
  async function (this: E2eWorld, name: string): Promise<void> {
    const response: RecordedHttpResponse = await readAccount(this, name);

    assertProblem(
      response,
      AUTHENTICATION_REQUIRED_STATUS,
      AUTHENTICATION_REQUIRED_CODE,
    );
    assert.equal(response.headers['www-authenticate'], BEARER_CHALLENGE);
  },
);

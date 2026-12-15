# Testing frontend components and modules

Frontend specs follow the same [unit testing](./unit-testing.md) structure as the backend: a `describe` for the module, one for each input, and one for each code flow named `when called` or `when called, and …`. This doc covers what is different in `packages/frontend`.

## Files

A component spec is `*.spec.tsx` next to the component. Every other spec is `*.spec.ts`. Both run in the `Unit` project, in jsdom.

## Dependencies are modules

Frontend modules are functions and components, not classes with injected dependencies. Replace a dependency by mocking its module, with a factory that lists only what the module under test uses:

```ts
vitest.mock(import('../api/userSelfServiceApi.ts'), () => ({
  signUpWithPassword: vitest.fn(),
}));
```

Type the mock when the real export returns a specific type, for example `vitest.fn<() => never>()` for `redirect`, or `vitest.fn<() => React.JSX.Element>()` for a child component.

## Rendering components

Render in `beforeAll`, assert in `it`, and clean up in `afterAll`:

```tsx
describe(SignUpForm, () => {
  describe('when submitted, and signUpWithPassword() resolves a failure', () => {
    beforeAll(async () => {
      (
        signUpWithPassword as Mock<typeof signUpWithPassword>
      ).mockResolvedValueOnce({ code: 'email-already-used', isSuccess: false });

      render(<SignUpForm httpApiUrl={HTTP_API_URL_FIXTURE} />);

      await fillSignUpForm(UserFixtures.anyPasswordCredentials.password);
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render the failure', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'An account with that email already exists.',
      );
    });
  });
});
```

- Query by role and accessible name (`getByRole('button', { name: 'Sign in' })`, `getByLabelText('Email')`), the way a shopper finds things. A query that needs a test id usually means the markup lacks a label.
- Drive forms with `userEvent`, then wait for the result with a `findBy…` query. A form action settles asynchronously.
- Call `cleanup()` in `afterAll`: the specs do not use vitest globals, so Testing Library cannot clean up on its own.
- A code flow of a component is the behavior of its dependencies after an interaction, so name it `when submitted, and …` or `when "Try again" is clicked`.

## Server components and pages

An async server component is a function that returns an element. Await it, then render the result:

```tsx
render(await SiteHeader());
```

A page composes feature components. Mock those components and assert the props the page passes, so the page spec tests the page and not its children:

```tsx
expect((SignInForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
  httpApiUrl: WebEnvironmentFixtures.any.publicHttpApiUrl,
});
```

## Server Actions and server modules

Test them like any function. Mock `next/headers`, `next/navigation` and the session store modules. A real `redirect` throws to stop rendering, so when the code after it would fail, make the mock throw as well.

## Fixtures

Shared test data goes in fixture classes in the feature's `fixtures/` folder, as [fixtures](./fixtures.md) describes: `UserFixtures`, `SessionFixtures`, `WebEnvironmentFixtures`, `HttpApiResultFixtures`. A fixture getter returns a new object each time, so keep the instance in a variable when a test compares by identity.

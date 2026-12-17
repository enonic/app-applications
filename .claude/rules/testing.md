---
paths:
  - '**/*.test.{ts,tsx}'
  - 'src/test/**'
---

# Testing

Mirrors app-settings' `testing.md`. One difference: **the script beans have no script harness here** —
no `ScriptTestSupport`, no golden fixtures. Adding one mirrors app-settings (`ScriptTestSupport` +
`t.assertJsonEquals` fixtures, `dependsOn pnpmPack`) and is its own task, not a line in a feature PR.
A bean that needs no XP service gets plain JUnit in `src/test/java` instead, e.g, `CountAliasesHandlerTest`. `./gradlew test` runs it; `pnpm check` does not.

- Vitest through `vp test`, config in the `test` block of `vite.config.ts`. Tests sit next to their
  subject. Client and server code are covered by the same run. Import the test API from
  `vite-plus/test`: `vitest` is not a root dependency.
- **The environment is `node` and no DOM library is installed, by decision.** Components are not
  rendered. Keep the testable part in a pure helper beside the component: row mapping, `enabled`
  predicates, sort and overflow maths.
- `describe` per unit, `it` naming the observable behaviour in present tense. Assert on values and
  error results, not on a mock having been called.
- **A test that needs the host passes a double**, not a store: `fakeHost()` from `src/test/mocks/fake-host.ts`
  into `createHostFrame`, or a `vi.fn()` where a command takes the frame's `notify`.
  `shared/host/frame.test.ts` and `application-commands.test.ts` are the two shapes. A test that needs
  the section's own configuration calls `setConfig` instead and clears `$config` in `afterEach` —
  `entities/application/api/application-lifecycle.api.test.ts`.
- XP libs and the two CJS packages that require `react` (`@enonic/ui`, `lucide-react`) resolve to
  doubles in `src/test/mocks/` through `test.alias`. A new XP lib, or a new icon reached through an
  entity barrel, needs its double added there first.
- `vi.restoreAllMocks()` in `afterEach` whenever a global was replaced; `vi.useFakeTimers()` plus
  `await vi.runAllTimersAsync()` for debounced behaviour.

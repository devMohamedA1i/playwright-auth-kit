# ts-playwright-auth-kit

Reusable Playwright E2E test harness helpers with cached auth sessions, API mocking fixtures, and visual-diff defaults.

Built in TypeScript for React and local-first web applications—lightweight, strictly typed, and verified with Vitest.

## Problem

End-to-end suites should reuse a logged-in browser state instead of logging in for every test. This kit caches auth state with expiry, matches API mocks without a server, and provides sane visual comparison defaults.

## Quickstart

1. Install:

```bash
npm install
```

2. Cache an auth state:

```ts
import { AuthSessionCache, MemoryAuthStorage } from 'ts-playwright-auth-kit';

const cache = new AuthSessionCache(new MemoryAuthStorage());
await cache.save({ cookies: [], origins: [] });
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

`AuthSessionCache` stores Playwright-shaped auth state behind a `KeyValueStorage` interface and expires it after `maxAgeMs`. The file-system adapter is intentionally left to the host project so tests can use memory storage. `mockResponseFor` resolves route fixtures, and `PLAYWRIGHT_CONFIG_SNIPPET` shows the expected `storageState` wiring.

## Usage

```ts
const finished = await cache.load();
const path = authStatePath('.auth', 'admin');
```

Exports are `AuthSessionCache`, `MemoryAuthStorage`, `authStatePath`, `routeMatches`, `mockResponseFor`, `defaultVisualDiff`, and `PLAYWRIGHT_CONFIG_SNIPPET`.

## License

Apache-2.0. See [LICENSE](LICENSE).

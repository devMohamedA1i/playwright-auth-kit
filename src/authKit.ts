export interface AuthState {
  cookies: Array<{ name: string; value: string; domain?: string; path?: string }>;
  origins: Array<{ origin: string; localStorage: Array<{ name: string; value: string }> }>;
  savedAt: number;
}

export interface KeyValueStorage {
  read(key: string): Promise<string | null>;
  write(key: string, value: string): Promise<void>;
}

export class MemoryAuthStorage implements KeyValueStorage {
  private map = new Map<string, string>();
  async read(key: string) { return this.map.get(key) ?? null; }
  async write(key: string, value: string) { this.map.set(key, value); }
}

export class AuthSessionCache {
  constructor(
    private storage: KeyValueStorage,
    private key = "auth-state",
    private maxAgeMs = 30 * 60 * 1000,
  ) {}

  async save(state: Omit<AuthState, "savedAt">, now = Date.now()): Promise<AuthState> {
    const full: AuthState = { ...state, savedAt: now };
    await this.storage.write(this.key, JSON.stringify(full));
    return full;
  }

  async load(now = Date.now()): Promise<AuthState | null> {
    const raw = await this.storage.read(this.key);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as AuthState;
      if (now - parsed.savedAt > this.maxAgeMs) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  async isFresh(now = Date.now()): Promise<boolean> {
    return (await this.load(now)) !== null;
  }
}

export function authStatePath(baseDir: string, user = "user"): string {
  const safe = user.replace(/[^a-zA-Z0-9_-]/g, "-");
  return `${baseDir.replace(/\/$/, "")}/${safe}.auth.json`;
}

export interface MockRoute {
  pattern: string;
  method?: string;
  response: unknown;
  status?: number;
}

export function routeMatches(route: MockRoute, url: string, method = "GET"): boolean {
  if (route.method && route.method.toUpperCase() !== method.toUpperCase()) return false;
  return url.includes(route.pattern);
}

export function mockResponseFor(routes: MockRoute[], url: string, method = "GET") {
  const route = routes.find((r) => routeMatches(r, url, method));
  if (!route) return null;
  return { status: route.status ?? 200, body: route.response };
}

export interface VisualDiffOptions {
  maxDiffPixelRatio: number;
  threshold: number;
  animations: "disabled" | "allow";
}

export function defaultVisualDiff(overrides: Partial<VisualDiffOptions> = {}): VisualDiffOptions {
  return { maxDiffPixelRatio: 0.01, threshold: 0.2, animations: "disabled", ...overrides };
}

export const PLAYWRIGHT_CONFIG_SNIPPET = `import { defineConfig } from '@playwright/test';\n\nexport default defineConfig({\n  use: { storageState: 'auth/user.auth.json' },\n  webServer: { command: 'npm run dev', url: 'http://127.0.0.1:5173', reuseExistingServer: true },\n});\n`;

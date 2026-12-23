import { afterAll, beforeEach, vi } from "vitest";
import { RedirectSignal, resetRuntime, runtime } from "./next-runtime";
import { resolveTestDatabaseUrl } from "./test-db";

process.env.DATABASE_URL = resolveTestDatabaseUrl();
process.env.AUTH_SECRET = "integration-tests-only-secret-0123456789abcdef";
delete process.env.UPSTASH_REDIS_REST_URL;
delete process.env.UPSTASH_REDIS_REST_TOKEN;
delete process.env.N8N_WEBHOOK_URL;
delete process.env.N8N_WEBHOOK_SECRET;
delete process.env.IMAGE_REMOTE_HOSTS;

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (runtime.cookies.has(name) ? { name, value: runtime.cookies.get(name) } : undefined),
    set: (name: string, value: string, options?: { maxAge?: number }) => {
      if (options?.maxAge === 0 || value === "") runtime.cookies.delete(name);
      else runtime.cookies.set(name, value);
    },
    delete: (name: string) => runtime.cookies.delete(name),
  }),
  headers: async () => new Headers(runtime.headers),
}));

vi.mock("next/cache", () => ({
  updateTag: (tag: string) => runtime.revalidatedTags.push(tag),
  revalidateTag: (tag: string) => runtime.revalidatedTags.push(tag),
  revalidatePath: (path: string) => runtime.revalidatedPaths.push(path),
  unstable_cache: <T extends (...args: never[]) => unknown>(fn: T) => fn,
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new RedirectSignal(url);
  },
  notFound: () => {
    throw new RedirectSignal("/404");
  },
}));

vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return {
    ...actual,
    after: (task: () => unknown) => {
      runtime.afterTasks.push(Promise.resolve().then(task));
    },
  };
});

beforeEach(async () => {
  resetRuntime();
  const { resetDatabase } = await import("./fixtures");
  await resetDatabase();
});

afterAll(async () => {
  const { getPrisma } = await import("@/server/db");
  await getPrisma().$disconnect();
});

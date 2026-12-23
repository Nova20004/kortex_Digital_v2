/** État partagé entre les mocks des modules Next (`setup.ts`) et les tests. */

export class RedirectSignal extends Error {
  constructor(public readonly url: string) {
    super(`NEXT_REDIRECT ${url}`);
    this.name = "RedirectSignal";
  }
}

export const runtime = {
  cookies: new Map<string, string>(),
  headers: new Headers(),
  revalidatedTags: [] as string[],
  revalidatedPaths: [] as string[],
  afterTasks: [] as Promise<unknown>[],
};

export function resetRuntime() {
  runtime.cookies.clear();
  runtime.headers = new Headers();
  runtime.revalidatedTags.length = 0;
  runtime.revalidatedPaths.length = 0;
  runtime.afterTasks.length = 0;
}

/** Attend les callbacks planifiés avec `after()` (webhook du lead). */
export async function flushAfter() {
  await Promise.all(runtime.afterTasks.splice(0));
}

/** Exécute une Server Action et capture une éventuelle redirection. */
export async function captureRedirect<T>(run: () => Promise<T>): Promise<{ result?: T; redirect?: string }> {
  try {
    return { result: await run() };
  } catch (error) {
    if (error instanceof RedirectSignal) return { redirect: error.url };
    throw error;
  }
}

/**
 * Thin fetch wrappers that turn a non-2xx response into a thrown Error carrying
 * the API's own message. Without this, pages did `setState(await res.json())`
 * unconditionally — so a 401 or 500 stored an error *object* where a list was
 * expected, and the next `.map()` crashed the whole page.
 */

async function toError(res: Response): Promise<Error> {
  const payload = await res.json().catch(() => null);
  return new Error(payload?.error || `Request failed (${res.status})`);
}

export async function apiGet<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw await toError(res);
  return res.json();
}

export async function apiSend<T>(
  url: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: unknown
): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw await toError(res);
  return res.json();
}

/** Narrow an unknown catch value to something safe to show a user. */
export function errorMessage(err: unknown, fallback = "Something went wrong.") {
  return err instanceof Error && err.message ? err.message : fallback;
}

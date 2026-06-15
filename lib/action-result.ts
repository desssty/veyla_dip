export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export function success<T>(data: T): ActionResult<T> {
  return { success: true, data };
}

export function successVoid(): ActionResult<void> {
  return { success: true, data: undefined };
}

export function failure(error: string): ActionResult<never> {
  return { success: false, error };
}

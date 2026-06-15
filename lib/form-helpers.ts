export function getStringOrNull(
  formData: FormData,
  key: string,
): string | null {
  const value = formData.get(key);

  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();

  return trimmed === "" ? null : trimmed;
}

export function getString(formData: FormData, key: string): string {
  const value = getStringOrNull(formData, key);

  if (!value) {
    throw new Error(`Поле "${key}" обязательно`);
  }

  return value;
}

export function getNumberOrNull(
  formData: FormData,
  key: string,
): number | null {
  const value = formData.get(key);

  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();

  if (trimmed === "") {
    return null;
  }

  const number = Number(trimmed);

  if (!Number.isFinite(number)) {
    throw new Error(`Поле "${key}" должно быть числом`);
  }

  return number;
}

export function getNumber(formData: FormData, key: string): number {
  const value = getNumberOrNull(formData, key);

  if (value === null) {
    throw new Error(`Поле "${key}" обязательно`);
  }

  return value;
}

export function getInt(formData: FormData, key: string): number {
  const value = getNumber(formData, key);

  if (!Number.isInteger(value)) {
    throw new Error(`Поле "${key}" должно быть целым числом`);
  }

  return value;
}

export function getBoolean(formData: FormData, key: string): boolean {
  const value = formData.get(key);

  return value === "true" || value === "on" || value === "1";
}

export function getFileOrNull(formData: FormData, key: string): File | null {
  const value = formData.get(key);

  if (!(value instanceof File)) {
    return null;
  }

  if (value.size === 0) {
    return null;
  }

  return value;
}

export function getFiles(formData: FormData, key: string): File[] {
  const all = formData.getAll(key);
  return all.filter((v): v is File => v instanceof File && v.size > 0);
}

/**
 * Получить массив строк из formData по одному ключу.
 * Полезно для `keepImageIds[]`.
 */
export function getStringArray(formData: FormData, key: string): string[] {
  return formData
    .getAll(key)
    .filter((v): v is string => typeof v === "string" && v.trim() !== "");
}

// lib/softDelete.ts
export const notDeleted = { deletedAt: null } as const;

export const softDeleteData = () => ({ deletedAt: new Date() });
export const restoreData = () => ({ deletedAt: null });

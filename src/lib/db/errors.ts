// Prisma errors carry a short `code` (for example "P2002" or "P2025"). Reading
// it must not depend on the generated client, so this stays a plain type guard.
export function getPrismaErrorCode(error: unknown): string | undefined {
  if (typeof error === "object" && error !== null && "code" in error && typeof error.code === "string") {
    return error.code;
  }

  return undefined;
}

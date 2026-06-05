// Guards against open redirects: only allow same-origin absolute paths.
// Rejects external URLs, protocol-relative ("//evil"), and backslash tricks.
export function safeInternalPath(
  value: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!value || !value.startsWith("/")) return fallback;
  if (value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}

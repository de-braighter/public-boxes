const SENSITIVE_FIELD_NAMES = new Set<string>([
  "email",
  "phone",
  "phonenumber",
  "password",
  "authorization",
  "token",
  "ssn",
  "taxid",
  "streetaddress",
  "ipaddress",
]);

const EMAIL_VALUE_REGEX = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const REDACTED_MARKER = "[REDACTED_PII]";

function normalizeFieldKey(rawKey: string): string {
  return rawKey.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
}

export function redactSensitiveFields(inputValue: unknown, depth = 0): unknown {
  if (depth > 6 || inputValue === null || inputValue === undefined) {
    return inputValue;
  }
  if (typeof inputValue === "string") {
    return inputValue.replace(EMAIL_VALUE_REGEX, REDACTED_MARKER);
  }
  if (Array.isArray(inputValue)) {
    return inputValue.map((element) => redactSensitiveFields(element, depth + 1));
  }
  if (typeof inputValue === "object") {
    const sanitizedRecord: Record<string, unknown> = {};
    for (const [key, fieldValue] of Object.entries(
      inputValue as Record<string, unknown>,
    )) {
      sanitizedRecord[key] = SENSITIVE_FIELD_NAMES.has(normalizeFieldKey(key))
        ? REDACTED_MARKER
        : redactSensitiveFields(fieldValue, depth + 1);
    }
    return sanitizedRecord;
  }
  return inputValue;
}

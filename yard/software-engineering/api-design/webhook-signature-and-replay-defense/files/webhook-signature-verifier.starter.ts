import { createHmac, timingSafeEqual } from "node:crypto";

const DEFAULT_MAX_CLOCK_SKEW_SECONDS = 300;
const SHA256_HEX_LENGTH = 64;
const SIGNATURE_PREFIX = "sha256=";

export type WebhookRejectionReason =
  | "missing_headers"
  | "invalid_timestamp"
  | "timestamp_out_of_window"
  | "malformed_signature"
  | "signature_mismatch"
  | "no_configured_secrets";

export class WebhookSignatureError extends Error {
  public readonly statusCode: 400 | 401;
  public readonly reason: WebhookRejectionReason;

  public constructor(
    statusCode: 400 | 401,
    reason: WebhookRejectionReason,
    message: string,
  ) {
    super(message);
    this.name = "WebhookSignatureError";
    this.statusCode = statusCode;
    this.reason = reason;
  }
}

export interface WebhookVerificationOptions {
  readonly rawBody: Buffer | Uint8Array;
  readonly signatureHeader: string;
  readonly timestampHeader: string;
  readonly activeSecrets: readonly string[];
  readonly nowEpochSeconds?: number;
  readonly maxClockSkewSeconds?: number;
}

export interface VerifiedWebhookEnvelope {
  readonly verifiedTimestampSeconds: number;
}

export interface OutboundWebhookHeaderOptions {
  readonly rawBody: Buffer | Uint8Array;
  readonly primarySecret: string;
  readonly eventId: string;
  readonly timestampSeconds?: number;
}

function parseTimestampHeader(rawTimestampHeader: string): number {
  const trimmedTimestamp = rawTimestampHeader.trim();
  if (!/^\d{9,12}$/.test(trimmedTimestamp)) {
    throw new WebhookSignatureError(
      400,
      "invalid_timestamp",
      "Webhook timestamp header must be a Unix epoch integer in seconds.",
    );
  }
  const parsedSeconds = Number(trimmedTimestamp);
  if (!Number.isSafeInteger(parsedSeconds) || parsedSeconds <= 0) {
    throw new WebhookSignatureError(
      400,
      "invalid_timestamp",
      "Webhook timestamp header is outside valid epoch bounds.",
    );
  }
  return parsedSeconds;
}

function extractCandidateDigests(rawSignatureHeader: string): Buffer[] {
  const candidateDigests: Buffer[] = [];
  const signatureTokens = rawSignatureHeader.split(",");
  for (const rawToken of signatureTokens) {
    const trimmedToken = rawToken.trim();
    if (!trimmedToken.startsWith(SIGNATURE_PREFIX)) {
      continue;
    }
    const hexDigest = trimmedToken.slice(SIGNATURE_PREFIX.length);
    if (
      hexDigest.length === SHA256_HEX_LENGTH &&
      /^[0-9a-fA-F]+$/.test(hexDigest)
    ) {
      candidateDigests.push(Buffer.from(hexDigest, "hex"));
    }
  }
  if (candidateDigests.length === 0) {
    throw new WebhookSignatureError(
      400,
      "malformed_signature",
      "Webhook signature header must contain at least one sha256=<64-hex> digest.",
    );
  }
  return candidateDigests;
}

export function computeWebhookHmacDigest(options: {
  readonly timestampSeconds: number;
  readonly rawBody: Buffer | Uint8Array;
  readonly signingSecret: string;
}): Buffer {
  const hmac = createHmac("sha256", options.signingSecret);
  hmac.update(`${options.timestampSeconds}.`, "utf8");
  hmac.update(options.rawBody);
  return hmac.digest();
}

function matchesExpectedDigest(
  expectedDigest: Buffer,
  candidateDigests: readonly Buffer[],
): boolean {
  for (const providedDigest of candidateDigests) {
    if (
      providedDigest.byteLength === expectedDigest.byteLength &&
      timingSafeEqual(providedDigest, expectedDigest)
    ) {
      return true;
    }
  }
  return false;
}

export function verifyWebhookSignature(
  options: WebhookVerificationOptions,
): VerifiedWebhookEnvelope {
  const usableSecrets = options.activeSecrets
    .map((secretValue) => secretValue.trim())
    .filter((secretValue) => secretValue.length > 0);
  if (usableSecrets.length === 0) {
    throw new WebhookSignatureError(
      401,
      "no_configured_secrets",
      "At least one active webhook signing secret must be configured.",
    );
  }
  if (!options.signatureHeader.trim() || !options.timestampHeader.trim()) {
    throw new WebhookSignatureError(
      401,
      "missing_headers",
      "Missing required webhook signature or timestamp header.",
    );
  }

  const verifiedTimestampSeconds = parseTimestampHeader(
    options.timestampHeader,
  );
  const nowSeconds =
    options.nowEpochSeconds ?? Math.floor(Date.now() / 1000);
  const maxSkewSeconds =
    options.maxClockSkewSeconds ?? DEFAULT_MAX_CLOCK_SKEW_SECONDS;
  const clockDeltaSeconds = Math.abs(nowSeconds - verifiedTimestampSeconds);
  if (clockDeltaSeconds > maxSkewSeconds) {
    throw new WebhookSignatureError(
      401,
      "timestamp_out_of_window",
      `Webhook timestamp skew ${clockDeltaSeconds}s exceeds allowed ${maxSkewSeconds}s replay window.`,
    );
  }

  const candidateDigests = extractCandidateDigests(options.signatureHeader);
  for (const signingSecret of usableSecrets) {
    const expectedDigest = computeWebhookHmacDigest({
      timestampSeconds: verifiedTimestampSeconds,
      rawBody: options.rawBody,
      signingSecret,
    });
    if (matchesExpectedDigest(expectedDigest, candidateDigests)) {
      return { verifiedTimestampSeconds };
    }
  }

  throw new WebhookSignatureError(
    401,
    "signature_mismatch",
    "Webhook HMAC-SHA256 signature verification failed.",
  );
}

export function createOutboundWebhookHeaders(
  options: OutboundWebhookHeaderOptions,
): Record<string, string> {
  const trimmedSecret = options.primarySecret.trim();
  if (!trimmedSecret) {
    throw new WebhookSignatureError(
      401,
      "no_configured_secrets",
      "Primary signing secret is required to sign outbound webhook payloads.",
    );
  }
  const timestampSeconds =
    options.timestampSeconds ?? Math.floor(Date.now() / 1000);
  const digestHex = computeWebhookHmacDigest({
    timestampSeconds,
    rawBody: options.rawBody,
    signingSecret: trimmedSecret,
  }).toString("hex");

  return {
    "x-webhook-id": options.eventId,
    "x-webhook-timestamp": String(timestampSeconds),
    "x-webhook-signature": `${SIGNATURE_PREFIX}${digestHex}`,
  };
}

import * as crypto from 'crypto';

/**
 * Constant-time HMAC SHA-256 verification for payment gateway webhooks.
 */
export function verifyHmacSignature(
  payload: string | Buffer,
  signature: string,
  secret: string,
  encoding: 'hex' | 'base64' = 'hex',
): boolean {
  if (!signature || !secret) return false;
  const computed = crypto.createHmac('sha256', secret).update(payload).digest(encoding);
  const sigBuf = Buffer.from(signature);
  const compBuf = Buffer.from(computed);
  if (sigBuf.length !== compBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, compBuf);
}

/**
 * SHA-256 hash helper for OTPs and idempotency digests.
 */
export function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

/**
 * Generate a unique membership number e.g. MEM-2026-482910
 */
export function generateMembershipNumber(): string {
  const year = new Date().getFullYear();
  const num = crypto.randomInt(100000, 999999);
  return `MEM-${year}-${num}`;
}

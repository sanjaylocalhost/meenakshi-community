import * as crypto from 'crypto';
import { generateMembershipNumber, sha256, verifyHmacSignature } from './crypto.util';

describe('Crypto & Membership Utilities', () => {
  it('generates formatted membership numbers MEM-YYYY-XXXXXX', () => {
    const id = generateMembershipNumber();
    expect(id).toMatch(/^MEM-\d{4}-\d{6}$/);
  });

  it('hashes OTP deterministically using sha256', () => {
    expect(sha256('482910')).toBe(sha256('482910'));
    expect(sha256('482910')).not.toBe(sha256('123456'));
  });

  it('verifies Razorpay hex HMAC-SHA256 webhook signature', () => {
    const payload = JSON.stringify({ event: 'payment.captured' });
    const secret = 'test-razorpay-secret';
    const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');

    expect(verifyHmacSignature(payload, sig, secret, 'hex')).toBe(true);
    expect(verifyHmacSignature(payload, 'invalid-sig', secret, 'hex')).toBe(false);
  });

  it('verifies Cashfree base64 timestamp+body HMAC-SHA256 webhook signature', () => {
    const timestamp = '1733390000';
    const rawBody = JSON.stringify({ type: 'PAYMENT_SUCCESS_WEBHOOK' });
    const secret = 'test-cashfree-secret';
    const sig = crypto.createHmac('sha256', secret).update(`${timestamp}${rawBody}`).digest('base64');

    expect(verifyHmacSignature(`${timestamp}${rawBody}`, sig, secret, 'base64')).toBe(true);
    expect(verifyHmacSignature(`${timestamp}${rawBody}`, 'wrong', secret, 'base64')).toBe(false);
  });
});

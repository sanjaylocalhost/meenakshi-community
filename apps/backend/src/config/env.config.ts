export default () => ({
  port: parseInt(process.env.PORT || '5000', 10),
  apiPrefix: process.env.API_PREFIX || 'api/v1',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  mobileWebUrl: process.env.MOBILE_WEB_URL || 'http://localhost:8082',
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-in-production-32ch',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-in-production-32ch',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },
  otp: {
    expiryMinutes: parseInt(process.env.OTP_EXPIRY_MINUTES || '5', 10),
    maxAttemptsPerHour: parseInt(process.env.OTP_MAX_ATTEMPTS_PER_HOUR || '5', 10),
  },
  membership: {
    feeInr: parseInt(process.env.MEMBERSHIP_FEE_INR || '2150', 10),
    gstPercent: parseInt(process.env.MEMBERSHIP_GST_PERCENT || '18', 10),
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    redirectUri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:5000/auth/google/callback',
  },
  cashfree: {
    env: process.env.CASHFREE_ENV || 'SANDBOX',
    appId: process.env.CASHFREE_APP_ID || '',
    secretKey: process.env.CASHFREE_SECRET_KEY || '',
    webhookSecret: process.env.CASHFREE_WEBHOOK_SECRET || 'dev-cashfree-webhook-secret',
  },
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || 'dev-razorpay-webhook-secret',
  },
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  useInMemoryQueue: process.env.USE_IN_MEMORY_QUEUE !== 'false',
});

const config = require('../config/security.config');

// In-memory tracking
const ipTracker = new Map();
const postTracker = new Map();
const failedAuthTracker = new Map();

function detectSuspiciousPatterns(req) {
  const flags = [];
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();

  // Track request count per IP
  if (!ipTracker.has(ip)) {
    ipTracker.set(ip, []);
  }
  const ipRequests = ipTracker.get(ip);
  ipRequests.push(now);
  
  // Clean old requests (older than 1 minute)
  const recentRequests = ipRequests.filter(time => now - time < 60000);
  ipTracker.set(ip, recentRequests);

  // 1. High request rate detection
  if (recentRequests.length > config.security.highRateThreshold) {
    flags.push({
      type: 'HIGH_REQUEST_RATE',
      severity: 'high',
      message: `${recentRequests.length} requests in last minute`,
      threshold: config.security.highRateThreshold
    });
  }

  // 2. Failed authentication detection
  if (req.originalUrl.includes('/login') && req.method === 'POST') {
    // Will be updated after response
    if (!failedAuthTracker.has(ip)) {
      failedAuthTracker.set(ip, []);
    }
  }

  // 3. Restricted endpoint access
  const isRestricted = config.security.restrictedEndpoints.some(endpoint => 
    req.originalUrl.startsWith(endpoint)
  );
  if (isRestricted) {
    flags.push({
      type: 'RESTRICTED_ENDPOINT',
      severity: 'critical',
      message: `Access to restricted endpoint: ${req.originalUrl}`,
      endpoint: req.originalUrl
    });
  }

  // 4. Abnormally large payload
  const payloadSize = parseInt(req.headers['content-length'] || 0);
  if (payloadSize > config.security.maxPayloadSize) {
    flags.push({
      type: 'PAYLOAD_TOO_LARGE',
      severity: 'high',
      message: `Payload size ${payloadSize} bytes exceeds limit`,
      size: payloadSize,
      limit: config.security.maxPayloadSize
    });
  } else if (payloadSize > config.security.suspiciousPayloadSize) {
    flags.push({
      type: 'SUSPICIOUS_PAYLOAD_SIZE',
      severity: 'medium',
      message: `Unusually large payload: ${payloadSize} bytes`,
      size: payloadSize
    });
  }

  return flags;
}

function trackFailedAuth(ip, failed) {
  const now = Date.now();
  
  if (!failedAuthTracker.has(ip)) {
    failedAuthTracker.set(ip, []);
  }
  
  const attempts = failedAuthTracker.get(ip);
  
  if (failed) {
    attempts.push(now);
  } else {
    // Clear on success
    failedAuthTracker.delete(ip);
    return [];
  }
  
  // Clean old attempts
  const recentAttempts = attempts.filter(time => 
    now - time < config.security.failedAuthWindow
  );
  failedAuthTracker.set(ip, recentAttempts);
  
  // Check threshold
  if (recentAttempts.length >= config.security.maxFailedAuth) {
    return [{
      type: 'FAILED_AUTH_ATTEMPTS',
      severity: 'critical',
      message: `${recentAttempts.length} failed login attempts`,
      attempts: recentAttempts.length,
      threshold: config.security.maxFailedAuth
    }];
  }
  
  return [];
}

function checkRateLimit(ip) {
  const requests = ipTracker.get(ip) || [];
  return requests.length <= config.rateLimit.maxRequests;
}

module.exports = {
  detectSuspiciousPatterns,
  trackFailedAuth,
  checkRateLimit
};

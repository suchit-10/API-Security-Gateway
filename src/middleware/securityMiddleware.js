const { detectSuspiciousPatterns, checkRateLimit } = require('../services/securityDetector');
const { writeFlaggedLog } = require('../services/flaggedLogWriter');

function securityMiddleware(req, res, next) {
  const ip = req.ip || req.connection.remoteAddress;
  
  // Check general rate limit
  if (!checkRateLimit(ip)) {
    const flaggedEntry = {
      timestamp: new Date().toISOString(),
      request_id: req.requestId,
      ip: ip,
      method: req.method,
      endpoint: req.originalUrl,
      flags: [{
        type: 'RATE_LIMIT_EXCEEDED',
        severity: 'critical',
        message: 'Rate limit exceeded (100 req/min)'
      }],
      action: 'BLOCKED'
    };
    
    writeFlaggedLog(flaggedEntry);
    
    return res.status(429).json({
      error: 'Too Many Requests',
      message: 'Rate limit exceeded. Please try again later.'
    });
  }
  
  // Detect suspicious patterns (non-blocking)
  const flags = detectSuspiciousPatterns(req);
  
  if (flags.length > 0) {
    const flaggedEntry = {
      timestamp: new Date().toISOString(),
      request_id: req.requestId,
      ip: ip,
      method: req.method,
      endpoint: req.originalUrl,
      headers: req.headers,
      payload_size: parseInt(req.headers['content-length'] || 0),
      flags: flags,
      action: 'FLAGGED'
    };
    
    writeFlaggedLog(flaggedEntry);
    req.securityFlags = flags;
  }
  
  next();
}

module.exports = securityMiddleware;

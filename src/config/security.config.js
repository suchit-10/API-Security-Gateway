module.exports = {
  // Rate Limiting
  rateLimit: {
    windowMs: 60000, // 1 minute
    maxRequests: 100, // max requests per window
  },

  // POST-specific rate limit
  postRateLimit: {
    windowMs: 10000, // 10 seconds
    maxRequests: 5, // max 5 POST requests
  },

  // Suspicious Pattern Detection
  security: {
    // High request rate threshold
    highRateThreshold: 50, // requests per minute from single IP
    
    // Failed auth attempts
    maxFailedAuth: 5, // max failed attempts per IP
    failedAuthWindow: 300000, // 5 minutes
    
    // Restricted endpoints
    restrictedEndpoints: [
      '/admin',
      '/config',
      '/internal',
      '/debug'
    ],
    
    // Payload size limit (in bytes)
    maxPayloadSize: 1048576, // 1MB
    suspiciousPayloadSize: 524288, // 512KB
  }
};

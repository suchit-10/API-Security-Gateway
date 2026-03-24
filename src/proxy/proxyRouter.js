const { createProxyMiddleware } = require('http-proxy-middleware');
const { trackFailedAuth } = require('../services/securityDetector');
const { writeFlaggedLog } = require('../services/flaggedLogWriter');

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';

const proxyMiddleware = createProxyMiddleware({
  target: BACKEND_URL,
  changeOrigin: true,
  onProxyRes: (proxyRes, req, res) => {
    const responseTime = Date.now() - req.startTime;
    const { writeLog } = require('../services/logWriter');
    
    const logEntry = {
      ...req.logData,
      status: proxyRes.statusCode,
      latency_ms: responseTime,
      response_headers: proxyRes.headers,
      security_flags: req.securityFlags || []
    };
    
    writeLog(logEntry);
    
    // Track failed auth
    if (req.originalUrl.includes('/login') && req.method === 'POST') {
      const ip = req.ip || req.connection.remoteAddress;
      const failed = proxyRes.statusCode === 401 || proxyRes.statusCode === 403;
      const authFlags = trackFailedAuth(ip, failed);
      
      if (authFlags.length > 0) {
        const flaggedEntry = {
          timestamp: new Date().toISOString(),
          request_id: req.logData.request_id,
          ip: ip,
          method: req.method,
          endpoint: req.originalUrl,
          flags: authFlags,
          action: 'FLAGGED'
        };
        writeFlaggedLog(flaggedEntry);
      }
    }
  }
});

module.exports = proxyMiddleware;

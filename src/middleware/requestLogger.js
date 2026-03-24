const { v4: uuidv4 } = require('uuid');

function requestLogger(req, res, next) {
  req.requestId = uuidv4();
  req.startTime = Date.now();
  
  req.logData = {
    timestamp: new Date().toISOString(),
    request_id: req.requestId,
    ip: req.ip || req.connection.remoteAddress,
    method: req.method,
    endpoint: req.originalUrl || req.url,
    protocol: req.protocol,
    user_agent: req.headers['user-agent'] || null,
    authorization: req.headers['authorization'] ? 'present' : null,
    content_type: req.headers['content-type'] || null,
    content_length: req.headers['content-length'] || null,
    payload_size: parseInt(req.headers['content-length'] || 0, 10),
    request_headers: req.headers
  };
  
  next();
}

module.exports = requestLogger;

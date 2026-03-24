const express = require('express');
const requestLogger = require('./middleware/requestLogger');
const securityMiddleware = require('./middleware/securityMiddleware');
const proxyMiddleware = require('./proxy/proxyRouter');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(requestLogger);
app.use(securityMiddleware);
app.use('/', proxyMiddleware);

app.listen(PORT, () => {
  console.log(`🏦 VaultProxy Gateway running on port ${PORT}`);
  console.log(`📡 Proxying to backend: ${process.env.BACKEND_URL || 'http://localhost:4000'}`);
  console.log(`📝 Logging to: logs/request.log`);
});

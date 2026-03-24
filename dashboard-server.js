const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');
const http = require('http');

const LOG_FILE = path.join(__dirname, 'logs/request.log');
const FLAGGED_LOG_FILE = path.join(__dirname, 'logs/flagged.log');
const PORT = 3002;

// HTTP server for stats endpoint
const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  
  if (req.url === '/stats') {
    const logs = [];
    const flaggedLogs = [];
    
    if (fs.existsSync(LOG_FILE)) {
      const content = fs.readFileSync(LOG_FILE, 'utf8')
        .split('\n')
        .filter(line => line.trim())
        .map(line => JSON.parse(line));
      logs.push(...content);
    }
    
    if (fs.existsSync(FLAGGED_LOG_FILE)) {
      const content = fs.readFileSync(FLAGGED_LOG_FILE, 'utf8')
        .split('\n')
        .filter(line => line.trim())
        .map(line => JSON.parse(line));
      flaggedLogs.push(...content);
    }
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ logs, flaggedLogs }));
  } else {
    res.writeHead(404);
    res.end();
  }
});

const wss = new WebSocket.Server({ server });

let clients = [];

wss.on('connection', (ws) => {
  clients.push(ws);
  console.log('📊 Dashboard connected');
  
  ws.on('close', () => {
    clients = clients.filter(client => client !== ws);
    console.log('📊 Dashboard disconnected');
  });
});

// Watch log file for changes
let lastSize = 0;
let lastFlaggedSize = 0;

setInterval(() => {
  // Watch request.log
  if (fs.existsSync(LOG_FILE)) {
    const stats = fs.statSync(LOG_FILE);
    if (stats.size > lastSize) {
      const content = fs.readFileSync(LOG_FILE, 'utf8');
      const lines = content.split('\n').filter(line => line.trim());
      const lastLog = lines[lines.length - 1];
      
      if (lastLog) {
        const logEntry = JSON.parse(lastLog);
        clients.forEach(client => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ type: 'log', data: logEntry }));
          }
        });
      }
      lastSize = stats.size;
    }
  }
  
  // Watch flagged.log
  if (fs.existsSync(FLAGGED_LOG_FILE)) {
    const stats = fs.statSync(FLAGGED_LOG_FILE);
    if (stats.size > lastFlaggedSize) {
      const content = fs.readFileSync(FLAGGED_LOG_FILE, 'utf8');
      const lines = content.split('\n').filter(line => line.trim());
      const lastLog = lines[lines.length - 1];
      
      if (lastLog) {
        const logEntry = JSON.parse(lastLog);
        clients.forEach(client => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ type: 'flagged', data: logEntry }));
          }
        });
      }
      lastFlaggedSize = stats.size;
    }
  }
}, 100);

server.listen(PORT, () => {
  console.log(`📊 WebSocket server running on http://localhost:${PORT}`);
  console.log(`🌐 React dashboard will run on http://localhost:3001`);
});

# VaultProxy 🏦

Node.js API Security Gateway with logging and real-time React dashboard.

## Quick Start

```bash
# Install
npm install
cd dashboard && npm install && cd ..

# Run manually
npm run backend    # Terminal 1
npm start          # Terminal 2  
npm run ws-server  # Terminal 3
npm run dashboard  # Terminal 4
```

**Dashboard:** http://localhost:3001

## Manual Testing

See `MANUAL-TESTS.md` for curl commands.

## Generate Report

```bash
npm run report
```

## Architecture

```
Client → Gateway (3000) → Backend (4000)
           ↓
      logs/request.log
           ↓
    WebSocket (3002) → React Dashboard (3001)
```

## Project Structure

```
src/
  server.js              # Gateway server
  middleware/
    requestLogger.js     # Request logging
  proxy/
    proxyRouter.js       # Proxy forwarding
  services/
    logWriter.js         # Log writer
dashboard/
  src/
    App.jsx              # React dashboard
backend.js               # Sample API
dashboard-server.js      # WebSocket server
report.js                # CLI report
```

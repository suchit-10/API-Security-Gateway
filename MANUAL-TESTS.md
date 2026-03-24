# Manual Testing Guide

## Setup

```bash
# Terminal 1
npm run backend

# Terminal 2
npm start

# Terminal 3
npm run ws-server

# Terminal 4
npm run dashboard
```

**Dashboard:** http://localhost:3001

## Test Cases

### 1. Normal Request (Success)
```
GET http://localhost:3000/health
```
**Expected:** Green badge, 200 status

### 2. Failed Authentication
```
POST http://localhost:3000/login
Headers: Content-Type: application/json
Body: {"password":"wrong"}
```
**Repeat 5+ times quickly**
**Expected:** Orange badge (401), then FLAGGED after 5 attempts

### 3. POST Rate Limit
```
POST http://localhost:3000/login
Headers: Content-Type: application/json
Body: {"username":"test","password":"test"}
```
**Send 6 times within 10 seconds**
**Expected:** 
- First 5: Success (200)
- 6th: Red BLOCKED badge with "POST rate limit exceeded"

### 4. Restricted Endpoint
```
GET http://localhost:3000/admin
```
**Expected:** FLAGGED with "RESTRICTED_ENDPOINT" flag

### 5. Server Error (500)
```
GET http://localhost:3000/error
```
**Expected:** Red badge with 500 status

### 6. Service Unavailable (503)
```
POST http://localhost:3000/crash
Headers: Content-Type: application/json
Body: {}
```
**Expected:** Red badge with 503 status

### 7. Large Payload
```
POST http://localhost:3000/data
Headers: Content-Type: application/json
Body: {"data": "<600KB of text>"}
```
**Expected:** FLAGGED with "SUSPICIOUS_PAYLOAD_SIZE"

### 8. High Request Rate
```
GET http://localhost:3000/health
```
**Send 50+ times quickly (within 1 minute)**
**Expected:** FLAGGED with "HIGH_REQUEST_RATE"

## Dashboard Features to Verify

### Logs Page
1. Click "Logs" in navbar
2. See all requests in table
3. Click any row to expand
4. Verify:
   - Request headers
   - Request body (if POST)
   - Response headers
   - Security flags (if flagged)
   - Latency

### Blocked Requests
- Red background
- "BLOCKED" badge instead of status code
- Security flags visible when expanded

### Filters
- Search by endpoint, IP, or request ID
- Filter by method (GET, POST, etc.)
- Filter by status (2xx, 4xx, 5xx)
- Clear button resets all filters

### Theme Toggle
- Click sun/moon icon in navbar
- Switch between dark and light theme

## CLI Reports

### Traffic Report
```bash
npm run report
```
Shows: Total requests, top IPs, top endpoints, avg latency

### Flagged Requests Report
```bash
npm run flagged-report
```
Shows: Flagged requests, threat types, top offending IPs

## Troubleshooting

**Port in use:**
```bash
npm run clean
```

**Logs not showing:**
- Restart WebSocket server (Terminal 3)
- Refresh dashboard in browser

**Blocked requests not visible:**
- Check `logs/flagged.log` file
- Restart WebSocket server
- Refresh dashboard

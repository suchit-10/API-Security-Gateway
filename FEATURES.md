# VaultProxy 🏦 - Features

## ✅ Implemented Features

### 1. Request Logging
All incoming requests are logged with:
- ✅ IP address
- ✅ HTTP method
- ✅ Endpoint (path + query)
- ✅ Headers (all)
- ✅ Payload size
- ✅ Timestamp
- ✅ Request ID (UUID)
- ✅ Protocol
- ✅ User agent
- ✅ Authorization header (if present)
- ✅ Content type
- ✅ Response status code
- ✅ Response time (latency in ms)
- ✅ Response headers

**Log Location:** `logs/request.log`

### 2. Security Pattern Detection

#### High Request Rate
- **Threshold:** 50 requests/minute from single IP
- **Severity:** High
- **Action:** Flagged (not blocked)

#### Failed Authentication
- **Threshold:** 5 failed login attempts
- **Window:** 5 minutes
- **Severity:** Critical
- **Action:** Flagged

#### Restricted Endpoints
- **Endpoints:** `/admin`, `/config`, `/internal`, `/debug`
- **Severity:** Critical
- **Action:** Flagged

#### Large Payloads
- **Suspicious:** >512KB
- **Blocked:** >1MB
- **Severity:** Medium/High
- **Action:** Flagged/Blocked

### 3. Rate Limiting
- **Limit:** 100 requests per minute per IP
- **Action:** Block with 429 status
- **Response:** `{"error": "Too Many Requests"}`

**Flagged Log Location:** `logs/flagged.log`

### 4. Real-time Dashboard

#### Metrics
- Total requests counter
- Requests per minute
- Average latency (P50)
- Active unique IPs

#### Top Endpoints Chart
- Bar chart showing top 5 endpoints
- Real-time updates

#### Logs Table
- Expandable rows
- Request/Response details
- Security flags display
- Color-coded status
- Blocked requests highlighted

#### Filters
- Search by endpoint, IP, request ID
- Filter by HTTP method
- Filter by status code (2xx, 4xx, 5xx)
- Clear all filters

#### Theme Toggle
- Dark theme (default)
- Light theme
- Smooth transitions

### 5. CLI Reports

#### Traffic Report
```bash
npm run report
```
Shows:
- Total requests
- Top IPs
- Top endpoints
- Average response time
- Request distribution by method

#### Flagged Requests Report
```bash
npm run flagged-report
```
Shows:
- Total flagged requests
- Threats by type
- Top offending IPs
- Recent incidents with details

## 🔧 Configuration

**File:** `src/config/security.config.js`

```javascript
{
  rateLimit: {
    windowMs: 60000,      // 1 minute
    maxRequests: 100      // max requests
  },
  security: {
    highRateThreshold: 50,           // requests/min
    maxFailedAuth: 5,                // failed attempts
    failedAuthWindow: 300000,        // 5 minutes
    restrictedEndpoints: [...],      // protected paths
    maxPayloadSize: 1048576,         // 1MB
    suspiciousPayloadSize: 524288    // 512KB
  }
}
```

## 📊 Dashboard Access

**URL:** http://localhost:3001

**Pages:**
- Dashboard - Metrics and overview
- Logs - Detailed request logs with filters

## 🧪 Testing

See `MANUAL-TESTS.md` for complete test cases.

**Quick Tests:**

```bash
# Normal request
curl http://localhost:3000/health

# Failed auth (repeat 5+ times)
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"password":"wrong"}'

# Restricted endpoint
curl http://localhost:3000/admin

# High rate (50+ times quickly)
for i in {1..60}; do curl http://localhost:3000/health; done
```

## 🚀 Architecture

```
Client Request
    ↓
Gateway (Port 3000)
    ├─ Request Logger
    ├─ Security Middleware
    │   ├─ Rate Limit Check
    │   ├─ Pattern Detection
    │   └─ Flag Suspicious
    └─ Proxy to Backend (Port 4000)
    ↓
Logs Written
    ├─ request.log (all requests)
    └─ flagged.log (suspicious/blocked)
    ↓
WebSocket Server (Port 3002)
    ├─ Watch log files
    └─ Stream to dashboard
    ↓
React Dashboard (Port 3001)
    └─ Real-time display
```

## 📝 Log Format

### Request Log
```json
{
  "timestamp": "2024-01-15T10:30:45.123Z",
  "request_id": "uuid",
  "ip": "::1",
  "method": "POST",
  "endpoint": "/login",
  "protocol": "http",
  "user_agent": "PostmanRuntime/7.51.1",
  "authorization": null,
  "content_type": "application/json",
  "content_length": "45",
  "payload_size": 45,
  "request_headers": {...},
  "status": 200,
  "latency_ms": 42,
  "response_headers": {...},
  "security_flags": []
}
```

### Flagged Log
```json
{
  "timestamp": "2024-01-15T10:30:45.123Z",
  "request_id": "uuid",
  "ip": "::1",
  "method": "POST",
  "endpoint": "/login",
  "headers": {...},
  "payload_size": 45,
  "flags": [
    {
      "type": "FAILED_AUTH_ATTEMPTS",
      "severity": "critical",
      "message": "5 failed login attempts",
      "attempts": 5,
      "threshold": 5
    }
  ],
  "action": "FLAGGED"
}
```

## 🔒 Security Features Summary

| Feature | Status | Action |
|---------|--------|--------|
| Request Logging | ✅ Working | Log all |
| Rate Limiting | ✅ Working | Block at 100/min |
| High Rate Detection | ✅ Working | Flag at 50/min |
| Failed Auth Tracking | ✅ Working | Flag at 5 attempts |
| Restricted Endpoints | ✅ Working | Flag access |
| Large Payload Detection | ✅ Working | Flag/Block |
| Real-time Dashboard | ✅ Working | Live updates |
| CLI Reports | ✅ Working | On demand |

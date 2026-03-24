# Status Code Testing

## 2xx Success

### 200 OK
```
GET http://localhost:3000/status/200
```
**Expected:** Green badge, 200

### 201 Created
```
GET http://localhost:3000/status/201
```
**Expected:** Green badge, 201

### 204 No Content
```
GET http://localhost:3000/status/204
```
**Expected:** Green badge, 204

## 3xx Redirection

### 301 Moved Permanently
```
GET http://localhost:3000/status/301
```
**Expected:** Blue badge, 301

### 302 Found
```
GET http://localhost:3000/status/302
```
**Expected:** Blue badge, 302

### 304 Not Modified
```
GET http://localhost:3000/status/304
```
**Expected:** Blue badge, 304

## 4xx Client Errors

### 400 Bad Request
```
GET http://localhost:3000/status/400
```
**Expected:** Orange badge, 400

### 401 Unauthorized
```
GET http://localhost:3000/status/401
```
**Expected:** Orange badge, 401

### 403 Forbidden
```
GET http://localhost:3000/status/403
```
**Expected:** Orange badge, 403

### 404 Not Found
```
GET http://localhost:3000/status/404
```
**Expected:** Orange badge, 404

### 405 Method Not Allowed
```
GET http://localhost:3000/status/405
```
**Expected:** Orange badge, 405

### 408 Request Timeout
```
GET http://localhost:3000/status/408
```
**Expected:** Orange badge, 408

### 429 Too Many Requests
```
GET http://localhost:3000/status/429
```
**Expected:** Orange badge, 429

## 5xx Server Errors

### 500 Internal Server Error
```
GET http://localhost:3000/status/500
```
**Expected:** Red badge, 500

### 501 Not Implemented
```
GET http://localhost:3000/status/501
```
**Expected:** Red badge, 501

### 502 Bad Gateway
```
GET http://localhost:3000/status/502
```
**Expected:** Red badge, 502

### 503 Service Unavailable
```
GET http://localhost:3000/status/503
```
**Expected:** Red badge, 503

### 504 Gateway Timeout
```
GET http://localhost:3000/status/504
```
**Expected:** Red badge, 504

## Dashboard Color Coding

- 🟢 **2xx (Success)** - Green (#43A047)
- 🔵 **3xx (Redirect)** - Blue (#1E88E5)
- 🟠 **4xx (Client Error)** - Orange (#FB8C00)
- 🔴 **5xx (Server Error)** - Red (#E53935)

## Quick Test All

Postman mein collection banao with all endpoints, phir "Run Collection" karo - sab status codes dashboard mein dikhenge!

const express = require("express");
const app = express();
const PORT = 4000;

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: Date.now() });
});

app.post("/login", (req, res) => {
  setTimeout(
    () => {
      // Simulate auth - fail if password is 'wrong'
      if (req.body.password === "wrong") {
        res.status(401).json({ success: false, error: "Invalid credentials" });
      } else {
        res.json({ success: true, token: "sample-token-123" });
      }
    },
    30 + Math.random() * 50,
  );
});

app.get("/products", (req, res) => {
  res.json({
    products: [
      { id: 1, name: "Product A" },
      { id: 2, name: "Product B" },
    ],
  });
});

app.get("/users/:id", (req, res) => {
  res.json({ id: req.params.id, name: "User " + req.params.id });
});

app.post("/data", (req, res) => {
  res.json({ received: true, size: JSON.stringify(req.body).length });
});

// Restricted endpoints for testing
app.get("/admin", (req, res) => {
  res.json({ message: "Admin panel" });
});

app.get("/config", (req, res) => {
  res.json({ message: "Configuration" });
});

// Error endpoint for testing
app.get("/error", (req, res) => {
  res
    .status(500)
    .json({ error: "Internal Server Error", message: "Something went wrong" });
});

app.post("/crash", (req, res) => {
  res
    .status(503)
    .json({
      error: "Service Unavailable",
      message: "Service temporarily down",
    });
});

// Status code testing endpoints
app.get("/status/200", (req, res) => {
  res.status(200).json({ status: 200, message: "OK" });
});

app.get("/status/201", (req, res) => {
  res.status(201).json({ status: 201, message: "Created" });
});

app.get("/status/204", (req, res) => {
  res.status(204).send();
});

app.get("/status/301", (req, res) => {
  res.status(301).json({ status: 301, message: "Moved Permanently" });
});

app.get("/status/302", (req, res) => {
  res.status(302).json({ status: 302, message: "Found" });
});

app.get("/status/304", (req, res) => {
  res.status(304).send();
});

app.get("/status/400", (req, res) => {
  res.status(400).json({ status: 400, error: "Bad Request" });
});

app.get("/status/401", (req, res) => {
  res.status(401).json({ status: 401, error: "Unauthorized" });
});

app.get("/status/403", (req, res) => {
  res.status(403).json({ status: 403, error: "Forbidden" });
});

app.get("/status/404", (req, res) => {
  res.status(404).json({ status: 404, error: "Not Found" });
});

app.get("/status/405", (req, res) => {
  res.status(405).json({ status: 405, error: "Method Not Allowed" });
});

app.get("/status/408", (req, res) => {
  res.status(408).json({ status: 408, error: "Request Timeout" });
});

app.get("/status/429", (req, res) => {
  res.status(429).json({ status: 429, error: "Too Many Requests" });
});

app.get("/status/500", (req, res) => {
  res.status(500).json({ status: 500, error: "Internal Server Error" });
});

app.get("/status/501", (req, res) => {
  res.status(501).json({ status: 501, error: "Not Implemented" });
});

app.get("/status/502", (req, res) => {
  res.status(502).json({ status: 502, error: "Bad Gateway" });
});

app.get("/status/503", (req, res) => {
  res.status(503).json({ status: 503, error: "Service Unavailable" });
});

app.get("/status/504", (req, res) => {
  res.status(504).json({ status: 504, error: "Gateway Timeout" });
});

app.listen(PORT, () => {
  console.log(`🔧 Backend API running on port ${PORT}`);
});

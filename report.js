const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, 'logs/request.log');

function generateReport() {
  if (!fs.existsSync(LOG_FILE)) {
    console.log('No log file found. Make some requests first.');
    return;
  }

  const logs = fs.readFileSync(LOG_FILE, 'utf8')
    .split('\n')
    .filter(line => line.trim())
    .map(line => JSON.parse(line));

  if (logs.length === 0) {
    console.log('No requests logged yet.');
    return;
  }

  // Total requests
  const totalRequests = logs.length;

  // Top IPs
  const ipCounts = {};
  logs.forEach(log => {
    ipCounts[log.ip] = (ipCounts[log.ip] || 0) + 1;
  });
  const topIPs = Object.entries(ipCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Top endpoints
  const endpointCounts = {};
  logs.forEach(log => {
    const endpoint = log.endpoint.split('?')[0];
    endpointCounts[endpoint] = (endpointCounts[endpoint] || 0) + 1;
  });
  const topEndpoints = Object.entries(endpointCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Average response time
  const avgLatency = Math.round(
    logs.reduce((sum, log) => sum + log.latency_ms, 0) / logs.length
  );

  // Request distribution by method
  const methodCounts = {};
  logs.forEach(log => {
    methodCounts[log.method] = (methodCounts[log.method] || 0) + 1;
  });

  // Print report
  console.log('\n═══════════════════════════════════════');
  console.log('       Traffic Summary Report');
  console.log('═══════════════════════════════════════\n');
  
  console.log(`Total Requests: ${totalRequests}\n`);
  
  console.log('Top IPs:');
  topIPs.forEach(([ip, count]) => {
    console.log(`  ${ip.padEnd(20)} ${count}`);
  });
  
  console.log('\nTop Endpoints:');
  topEndpoints.forEach(([endpoint, count]) => {
    console.log(`  ${endpoint.padEnd(20)} ${count}`);
  });
  
  console.log(`\nAverage Response Time: ${avgLatency} ms\n`);
  
  console.log('Request Distribution by Method:');
  Object.entries(methodCounts).forEach(([method, count]) => {
    console.log(`  ${method.padEnd(10)} ${count}`);
  });
  
  console.log('\n═══════════════════════════════════════\n');
}

generateReport();

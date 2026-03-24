const fs = require('fs');
const path = require('path');

const FLAGGED_LOG_FILE = path.join(__dirname, 'logs/flagged.log');

function generateFlaggedReport() {
  if (!fs.existsSync(FLAGGED_LOG_FILE)) {
    console.log('No flagged requests found.');
    return;
  }

  const logs = fs.readFileSync(FLAGGED_LOG_FILE, 'utf8')
    .split('\n')
    .filter(line => line.trim())
    .map(line => JSON.parse(line));

  if (logs.length === 0) {
    console.log('No flagged requests found.');
    return;
  }

  console.log('\n═══════════════════════════════════════');
  console.log('     🚨 Flagged Requests Report');
  console.log('═══════════════════════════════════════\n');
  
  console.log(`Total Flagged: ${logs.length}\n`);

  // Group by flag type
  const flagTypes = {};
  logs.forEach(log => {
    log.flags.forEach(flag => {
      flagTypes[flag.type] = (flagTypes[flag.type] || 0) + 1;
    });
  });

  console.log('Threats by Type:');
  Object.entries(flagTypes)
    .sort((a, b) => b[1] - a[1])
    .forEach(([type, count]) => {
      console.log(`  ${type.padEnd(30)} ${count}`);
    });

  // Top offending IPs
  const ipCounts = {};
  logs.forEach(log => {
    ipCounts[log.ip] = (ipCounts[log.ip] || 0) + 1;
  });

  console.log('\nTop Offending IPs:');
  Object.entries(ipCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .forEach(([ip, count]) => {
      console.log(`  ${ip.padEnd(20)} ${count} incidents`);
    });

  // Recent incidents
  console.log('\nRecent Incidents (Last 5):');
  logs.slice(-5).reverse().forEach(log => {
    console.log(`\n  [${log.timestamp}]`);
    console.log(`  IP: ${log.ip}`);
    console.log(`  ${log.method} ${log.endpoint}`);
    console.log(`  Flags:`);
    log.flags.forEach(flag => {
      console.log(`    - [${flag.severity.toUpperCase()}] ${flag.type}: ${flag.message}`);
    });
  });

  console.log('\n═══════════════════════════════════════\n');
}

generateFlaggedReport();

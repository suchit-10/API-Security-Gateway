const fs = require('fs');
const path = require('path');

const FLAGGED_LOG_FILE = path.join(__dirname, '../../logs/flagged.log');

function writeFlaggedLog(logEntry) {
  const logLine = JSON.stringify(logEntry) + '\n';
  fs.appendFileSync(FLAGGED_LOG_FILE, logLine, 'utf8');
}

module.exports = { writeFlaggedLog };

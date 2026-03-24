const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, '../../logs/request.log');

function writeLog(logEntry) {
  const logLine = JSON.stringify(logEntry) + '\n';
  fs.appendFileSync(LOG_FILE, logLine, 'utf8');
}

module.exports = { writeLog };

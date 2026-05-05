// src/logger.js — Cycle logger with file + console output

const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, '../logs/trading.log');

// Ensure logs dir exists
const logsDir = path.dirname(LOG_FILE);
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

function timestamp() {
  return new Date().toISOString().replace('T', ' ').substring(0, 19);
}

function log(status, price, rsi, action, extra = '') {
  const line = [
    `[${timestamp()}]`,
    `[Status]: ${status}`,
    `[Price]: ${price}`,
    `[RSI]: ${rsi}`,
    `[Action]: ${action}`,
    extra ? `[Info]: ${extra}` : '',
  ]
    .filter(Boolean)
    .join('  |  ');

  console.log(line);
  fs.appendFileSync(LOG_FILE, line + '\n');
}

function logRaw(msg) {
  const line = `[${timestamp()}] ${msg}`;
  console.log(line);
  fs.appendFileSync(LOG_FILE, line + '\n');
}

module.exports = { log, logRaw };

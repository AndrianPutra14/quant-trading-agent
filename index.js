// index.js — Main entry point for the Autonomous Quantitative Trading Agent

require('dotenv').config();
const cfg = require('./config/settings');
const { runCycle } = require('./src/tradingCycle');
const { logRaw } = require('./src/logger');

let consecutiveErrors = 0;
let isRunning = true;

async function safeCycle() {
  if (!isRunning) return;

  try {
    await runCycle();
    consecutiveErrors = 0; // reset on success
  } catch (err) {
    consecutiveErrors++;
    logRaw(`[ERROR] Cycle failed (${consecutiveErrors}/${cfg.MAX_CONSECUTIVE_ERRORS}): ${err.message}`);

    if (consecutiveErrors >= cfg.MAX_CONSECUTIVE_ERRORS) {
      logRaw('⛔ CRITICAL ERROR: Too many consecutive failures. Trading agent HALTED.');
      console.error('\n========================================');
      console.error('   ⛔  CRITICAL ERROR — AGENT HALTED   ');
      console.error('========================================\n');
      isRunning = false;
      clearInterval(loopHandle);
    }
  }
}

// ── Startup ──────────────────────────────────────────────────────────────────
console.log('╔══════════════════════════════════════════════════╗');
console.log('║  Autonomous Quantitative Trading Agent  🤖       ║');
console.log('║  Pair: BTC/USDT  |  Timeframe: 15m               ║');
console.log('║  Mode: Binance TESTNET                            ║');
console.log('╚══════════════════════════════════════════════════╝');
console.log(`Trade amount: ${cfg.TRADE_AMOUNT_USDT} USDT`);
console.log(`RSI oversold threshold: ${cfg.RSI_OVERSOLD}`);
console.log(`TP: +${cfg.TAKE_PROFIT_PCT}%  |  SL: -${cfg.STOP_LOSS_PCT}%`);
console.log(`Cycle interval: ${cfg.CYCLE_INTERVAL_MS / 60000} minutes\n`);

// Run immediately, then every CYCLE_INTERVAL_MS
safeCycle();
const loopHandle = setInterval(safeCycle, cfg.CYCLE_INTERVAL_MS);

// Graceful shutdown on SIGINT / SIGTERM
process.on('SIGINT', () => {
  logRaw('[SHUTDOWN] Received SIGINT. Stopping agent...');
  clearInterval(loopHandle);
  process.exit(0);
});
process.on('SIGTERM', () => {
  logRaw('[SHUTDOWN] Received SIGTERM. Stopping agent...');
  clearInterval(loopHandle);
  process.exit(0);
});

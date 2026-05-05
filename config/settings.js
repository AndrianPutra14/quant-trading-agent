// config/settings.js — Trading Agent Configuration

module.exports = {
  // Binance Testnet API (replace with your actual testnet keys)
  API_KEY: process.env.BINANCE_API_KEY || 'YOUR_TESTNET_API_KEY',
  API_SECRET: process.env.BINANCE_API_SECRET || 'YOUR_TESTNET_API_SECRET',

  // Binance Testnet base URLs
  BASE_URL: 'https://testnet.binance.vision',
  WS_BASE: 'wss://testnet.binance.vision/ws',

  // Trading parameters
  PAIR: 'BTCUSDT',
  TIMEFRAME: '15m',
  TRADE_AMOUNT_USDT: 20,       // Fixed trade size in USDT

  // Indicators
  RSI_PERIOD: 14,
  EMA_PERIOD: 20,
  RSI_OVERSOLD: 35,

  // Exit targets (percentage from entry)
  TAKE_PROFIT_PCT: 2.5,        // +2.5%
  STOP_LOSS_PCT: 1.2,          // -1.2%

  // Loop interval in milliseconds (10 minutes)
  CYCLE_INTERVAL_MS: 10 * 60 * 1000,

  // Safety: max consecutive API errors before halt
  MAX_CONSECUTIVE_ERRORS: 3,
};

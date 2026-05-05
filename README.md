# 🤖 Autonomous Quantitative Trading Agent

A fully autonomous trading bot for **BTC/USDT** on **Binance Testnet**, built with Node.js.

---

## Strategy

| Parameter | Value |
|---|---|
| Pair | BTC/USDT |
| Timeframe | 15 minutes |
| Entry (BUY) | RSI(14) < 35 **AND** Price < EMA(20) |
| Trade Size | 20 USDT (fixed) |
| Take Profit | +2.5% from entry (Limit Sell) |
| Stop Loss | -1.2% from entry (Stop-Market Sell) |
| Cycle | Every 10 minutes |

---

## Project Structure

```
quant-trading-agent/
├── config/
│   └── settings.js       # All configurable parameters
├── src/
│   ├── binanceClient.js  # Binance Testnet REST API wrapper
│   ├── indicators.js     # RSI & EMA calculators
│   ├── positionManager.js# In-memory open position tracker
│   ├── tradingCycle.js   # Core strategy logic
│   └── logger.js         # Console + file logger
├── logs/
│   └── trading.log       # Auto-generated trade log
├── index.js              # Entry point + main loop
├── package.json
├── .env.example
└── README.md
```

---

## Quick Start

### 1. Get Binance Testnet API Keys
1. Go to https://testnet.binance.vision/
2. Log in with GitHub
3. Generate API Key and Secret

### 2. Setup

```bash
# Clone or navigate to project
cd quant-trading-agent

# Install dependencies
npm install

# Copy and fill in your keys
cp .env.example .env
# Edit .env → set BINANCE_API_KEY and BINANCE_API_SECRET
```

### 3. Configure Trade Amount

Open `config/settings.js` and set:
```js
TRADE_AMOUNT_USDT: 20,   // ← change to desired amount
```

### 4. Run

```bash
npm start
```

---

## Log Format

Each cycle produces a structured log line:

```
[Status]: Analysing | [Price]: 27450.00 | [RSI]: 41.23 | [Action]: Wait
[Status]: In-Trade  | [Price]: 27310.00 | [RSI]: 33.80 | [Action]: Buy  | [Info]: Entry=27310 | TP=27993.03 | SL=26982.68
```

Logs are saved to `logs/trading.log`.

---

## Safety Guardrails

- **No double-entry**: New BUY blocked while a position is open.
- **Error circuit-breaker**: After 3 consecutive API errors, agent halts and logs `⛔ CRITICAL ERROR`.
- **Testnet only**: No real funds at risk.

---

## Customization

All parameters live in `config/settings.js`:

```js
TRADE_AMOUNT_USDT: 20     // Position size
RSI_OVERSOLD: 35          // RSI entry threshold
TAKE_PROFIT_PCT: 2.5      // TP percentage
STOP_LOSS_PCT: 1.2        // SL percentage
CYCLE_INTERVAL_MS: 600000 // Cycle (ms) — default 10 min
```

---

## Disclaimer

**For educational/testnet use only. Never run with real funds without proper risk management.**

// src/tradingCycle.js — Core trading logic executed every 10 minutes

const cfg = require('../config/settings');
const client = require('./binanceClient');
const { calcRSI, calcEMA } = require('./indicators');
const position = require('./positionManager');
const { log, logRaw } = require('./logger');

/**
 * Round a number to the given decimal places.
 * Binance requires precise quantity/price formatting.
 */
function round(value, decimals) {
  return parseFloat(value.toFixed(decimals));
}

async function runCycle() {
  // ── 1. Fetch klines ───────────────────────────────────────────────────────
  const klines = await client.getKlines(cfg.PAIR, cfg.TIMEFRAME, 100);
  const closes = klines.map((k) => parseFloat(k[4]));

  // ── 2. Calculate indicators ───────────────────────────────────────────────
  const rsiArr = calcRSI(closes, cfg.RSI_PERIOD);
  const emaArr = calcEMA(closes, cfg.EMA_PERIOD);

  const currentPrice = closes[closes.length - 1];
  const currentRSI = rsiArr[rsiArr.length - 1];
  const currentEMA = emaArr[emaArr.length - 1];

  const rsiDisplay = isNaN(currentRSI) ? 'N/A' : currentRSI.toFixed(2);
  const priceDisplay = currentPrice.toFixed(2);

  // ── 3. If already in a position, just report status ───────────────────────
  if (position.hasPosition()) {
    const pos = position.get();
    log(
      'In-Trade',
      priceDisplay,
      rsiDisplay,
      'Hold',
      `Entry=${pos.entryPrice} | TP/SL orders placed`
    );
    return;
  }

  // ── 4. Entry logic ────────────────────────────────────────────────────────
  const entryCondition =
    !isNaN(currentRSI) &&
    !isNaN(currentEMA) &&
    currentRSI < cfg.RSI_OVERSOLD &&
    currentPrice < currentEMA;

  if (!entryCondition) {
    log('Analysing', priceDisplay, rsiDisplay, 'Wait',
      `EMA20=${currentEMA.toFixed(2)} | RSI<${cfg.RSI_OVERSOLD}=${currentRSI < cfg.RSI_OVERSOLD} | Price<EMA=${currentPrice < currentEMA}`
    );
    return;
  }

  // ── 5. Execute Market BUY ─────────────────────────────────────────────────
  logRaw(`>>> BUY SIGNAL: RSI=${rsiDisplay}, Price=${priceDisplay}, EMA=${currentEMA.toFixed(2)}`);

  const buyOrder = await client.placeMarketBuy(cfg.PAIR, cfg.TRADE_AMOUNT_USDT);
  logRaw(`Buy order placed: orderId=${buyOrder.orderId} | status=${buyOrder.status}`);

  // Derive fill price and quantity from the order fills
  let totalQty = 0;
  let totalCost = 0;
  for (const fill of (buyOrder.fills || [])) {
    const qty = parseFloat(fill.qty);
    const price = parseFloat(fill.price);
    totalQty += qty;
    totalCost += qty * price;
  }
  const avgEntryPrice = totalQty > 0 ? totalCost / totalQty : currentPrice;
  const quantity = round(totalQty, 6);

  logRaw(`Avg Entry Price: ${avgEntryPrice.toFixed(2)} | Quantity: ${quantity}`);

  // ── 6. Place TP (Limit Sell) ──────────────────────────────────────────────
  const tpPrice = round(avgEntryPrice * (1 + cfg.TAKE_PROFIT_PCT / 100), 2);
  const slPrice = round(avgEntryPrice * (1 - cfg.STOP_LOSS_PCT / 100), 2);

  let tpOrderId = null;
  let slOrderId = null;

  try {
    const tpOrder = await client.placeLimitSell(cfg.PAIR, quantity, tpPrice);
    tpOrderId = tpOrder.orderId;
    logRaw(`TP Limit Sell placed: orderId=${tpOrderId} | price=${tpPrice}`);
  } catch (err) {
    logRaw(`WARN: Failed to place TP order: ${err.message}`);
  }

  // ── 7. Place SL (Stop-Market Sell) ────────────────────────────────────────
  try {
    const slOrder = await client.placeStopMarketSell(cfg.PAIR, quantity, slPrice);
    slOrderId = slOrder.orderId;
    logRaw(`SL Stop-Market placed: orderId=${slOrderId} | stopPrice=${slPrice}`);
  } catch (err) {
    logRaw(`WARN: Failed to place SL order: ${err.message}`);
  }

  // ── 8. Record open position ───────────────────────────────────────────────
  position.open({ entryPrice: avgEntryPrice.toFixed(2), quantity, tpOrderId, slOrderId });

  log('In-Trade', priceDisplay, rsiDisplay, 'Buy',
    `Entry=${avgEntryPrice.toFixed(2)} | TP=${tpPrice} | SL=${slPrice}`
  );
}

module.exports = { runCycle };

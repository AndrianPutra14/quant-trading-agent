// src/binanceClient.js — Authenticated Binance REST client (Testnet)

const crypto = require('crypto');
const https = require('https');
const cfg = require('../config/settings');

function sign(queryString) {
  return crypto
    .createHmac('sha256', cfg.API_SECRET)
    .update(queryString)
    .digest('hex');
}

function request(method, path, params = {}, signed = false) {
  return new Promise((resolve, reject) => {
    let qs = Object.entries(params)
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join('&');

    if (signed) {
      const timestamp = Date.now();
      qs += (qs ? '&' : '') + `timestamp=${timestamp}`;
      qs += `&signature=${sign(qs)}`;
    }

    const fullPath = path + (qs ? `?${qs}` : '');
    const url = new URL(cfg.BASE_URL + fullPath);

    const options = {
      hostname: url.hostname,
      path: url.pathname + url.search,
      method,
      headers: {
        'X-MBX-APIKEY': cfg.API_KEY,
        'Content-Type': 'application/json',
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.code && parsed.code < 0) {
            reject(new Error(`Binance API Error ${parsed.code}: ${parsed.msg}`));
          } else {
            resolve(parsed);
          }
        } catch (e) {
          reject(new Error(`JSON parse error: ${data}`));
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

module.exports = {
  // Market data
  getKlines: (symbol, interval, limit = 100) =>
    request('GET', '/api/v3/klines', { symbol, interval, limit }),

  getPrice: (symbol) =>
    request('GET', '/api/v3/ticker/price', { symbol }),

  // Account
  getAccount: () =>
    request('GET', '/api/v3/account', {}, true),

  getOpenOrders: (symbol) =>
    request('GET', '/api/v3/openOrders', { symbol }, true),

  // Orders
  placeMarketBuy: (symbol, quoteOrderQty) =>
    request('POST', '/api/v3/order', {
      symbol,
      side: 'BUY',
      type: 'MARKET',
      quoteOrderQty,
    }, true),

  placeLimitSell: (symbol, quantity, price) =>
    request('POST', '/api/v3/order', {
      symbol,
      side: 'SELL',
      type: 'LIMIT',
      timeInForce: 'GTC',
      quantity,
      price,
    }, true),

  placeStopMarketSell: (symbol, quantity, stopPrice) =>
    request('POST', '/api/v3/order', {
      symbol,
      side: 'SELL',
      type: 'STOP_LOSS',
      timeInForce: 'GTC',
      quantity,
      stopPrice,
      price: stopPrice,   // required by some endpoints
    }, true),

  cancelOrder: (symbol, orderId) =>
    request('DELETE', '/api/v3/order', { symbol, orderId }, true),

  cancelAllOrders: (symbol) =>
    request('DELETE', '/api/v3/openOrders', { symbol }, true),
};

// src/positionManager.js — In-memory position tracker

let position = null; // null = no open position

module.exports = {
  hasPosition() {
    return position !== null;
  },

  open(data) {
    position = {
      entryPrice: data.entryPrice,
      quantity: data.quantity,
      tpOrderId: data.tpOrderId || null,
      slOrderId: data.slOrderId || null,
      openedAt: new Date().toISOString(),
    };
    console.log(`[PositionManager] Position opened: ${JSON.stringify(position)}`);
  },

  close() {
    console.log('[PositionManager] Position closed.');
    position = null;
  },

  get() {
    return position;
  },
};

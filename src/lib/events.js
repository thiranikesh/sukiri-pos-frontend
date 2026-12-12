/** App-wide notifications between unrelated components (e.g. the top-bar low-stock badge). */
export const STOCK_CHANGED = 'sukiri:stock-changed'

export function notifyStockChanged() {
  window.dispatchEvent(new Event(STOCK_CHANGED))
}

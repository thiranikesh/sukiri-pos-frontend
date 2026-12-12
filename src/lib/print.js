import { STORAGE_KEYS } from '@/lib/constants'

const DONE_MESSAGE = 'sukiri-print-done'

/**
 * Prints a /print/* route through a hidden iframe, so the POS screen stays open and no popup
 * blocker is involved. The print page calls window.print() and then posts DONE_MESSAGE.
 */
export function printRoute(path) {
  const iframe = document.createElement('iframe')
  iframe.setAttribute('aria-hidden', 'true')
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden'
  const separator = path.includes('?') ? '&' : '?'
  iframe.src = `${path}${separator}autoprint=1`

  const cleanup = () => {
    window.removeEventListener('message', onMessage)
    iframe.remove()
  }
  const onMessage = (event) => {
    if (event.source === iframe.contentWindow && event.data === DONE_MESSAGE) setTimeout(cleanup, 500)
  }
  window.addEventListener('message', onMessage)
  setTimeout(cleanup, 120000)
  document.body.appendChild(iframe)
}

/** Called by print pages after window.print() returns. */
export function notifyPrintDone() {
  if (window.parent && window.parent !== window) window.parent.postMessage(DONE_MESSAGE, window.location.origin)
}

/** Customer bill. variant: undefined (receipt) | 'copy' (reprint) | 'prebill' (guest check). */
export function printBill(orderId, variant) {
  printRoute(`/print/bill/${orderId}${variant ? `?variant=${variant}` : ''}`)
}

/** Kitchen ticket. The KOT data only exists in the /kot response, so it is handed over via localStorage. */
export function printKot(kot) {
  const key = `${kot.orderId}-${kot.kotNumber}`
  localStorage.setItem(`${STORAGE_KEYS.KOT_PREFIX}${key}`, JSON.stringify(kot))
  printRoute(`/print/kot/${key}`)
}

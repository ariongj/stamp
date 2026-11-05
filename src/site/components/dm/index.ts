// Order-by-DM toolkit (Instagram first, WhatsApp when the shop sets a number).
//   const msg = buildDmMessage({ kind: 'order', items: dmItemsFromTotals(totals, lang), total: totals.total, city }, lang);
//   <DmButtons message={msg} />            → copy + toast + open https://ig.me/m/stamp.wear
//   openInstagramDm(msg)                    → the same from any click handler
export { DM } from './dict';
export { buildDmMessage, dmItem, dmItemsFromOrder, dmItemsFromTotals, type DmContext, type DmItem, type DmMessageInput } from './message';
export { copyText, LAST_ORDER_KEY, instagramDmUrl, instagramHandle, openInstagramDm, openWhatsApp, whatsappDigits, whatsappUrl } from './channels';
export { DmButtons, useDm } from './DmButtons';

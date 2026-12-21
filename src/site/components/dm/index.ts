// Order-by-DM toolkit (Instagram first, WhatsApp when the shop sets a number).
//   const msg = buildDmMessage({ kind: 'order', items: dmItemsFromTotals(totals, lang), total: totals.total, city }, lang);
//   <DmButtons message={msg} />            → copy + toast + open the shop's Instagram DM (or /dm in the demo)
//   openInstagramDm(msg)                    → the same from any click handler
export { DM } from './dict';
export { buildDmMessage, dmItem, dmItemsFromOrder, dmItemsFromTotals, type DmContext, type DmItem, type DmMessageInput } from './message';
export { copyText, DM_DRAFT_KEY, instagramDmUrl, instagramHandle, instagramProfileUrl, isDemoHandle, LAST_ORDER_KEY, openInstagramDm, openWhatsApp, whatsappDigits, whatsappUrl } from './channels';
export { DmButtons, useDm } from './DmButtons';

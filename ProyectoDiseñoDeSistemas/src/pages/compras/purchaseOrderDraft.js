const PURCHASE_ORDER_DRAFT_KEY = 'pastafab_presupuesto_para_orden';

export function savePurchaseOrderDraft(budget) {
  try {
    sessionStorage.setItem(PURCHASE_ORDER_DRAFT_KEY, JSON.stringify(budget));
  } catch {
    // El almacenamiento puede no estar disponible.
  }
}

export function readPurchaseOrderDraft() {
  try {
    const raw = sessionStorage.getItem(PURCHASE_ORDER_DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearPurchaseOrderDraft() {
  try {
    sessionStorage.removeItem(PURCHASE_ORDER_DRAFT_KEY);
  } catch {
    // El almacenamiento puede no estar disponible.
  }
}

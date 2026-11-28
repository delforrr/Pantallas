const COBRO_DRAFT_KEY = 'pastafab_cobro_para_comprobante';

export function saveCobroDraft(cobro) {
  try {
    sessionStorage.setItem(COBRO_DRAFT_KEY, JSON.stringify(cobro));
  } catch {
    // El almacenamiento puede no estar disponible.
  }
}

export function readCobroDraft() {
  try {
    const raw = sessionStorage.getItem(COBRO_DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearCobroDraft() {
  try {
    sessionStorage.removeItem(COBRO_DRAFT_KEY);
  } catch {
    // El almacenamiento puede no estar disponible.
  }
}

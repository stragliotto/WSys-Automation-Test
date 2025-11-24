/* # =========================================
# cypress/support/utils/tagged.js
# Util robusto para describe/it com tags
# - roda tudo no modo UI (isInteractive)
# - quando há filtro (env.tags), só executa se houver interseção
# - fallback seguro: se der qualquer erro, executa (não bloqueia suite)
# ========================================= */
export function getActiveTags() {
  try {
    const raw = Cypress.env('tags');
    if (!raw || typeof raw !== 'string') return [];
    return raw.split(',').map(t => t.trim()).filter(Boolean);
  } catch {
    return [];
  }
}

export function isInteractiveMode() {
  try {
    // Cypress 10+ mantém essa flag
    return !!Cypress.config('isInteractive');
  } catch {
    return false;
  }
}

export function shouldRun(testTags = []) {
  try {
    // 1) No modo UI: SEMPRE roda (evita “sumir” teste na depuração)
    if (isInteractiveMode()) return true;

    // 2) Sem filtro: roda tudo
    const active = getActiveTags();
    if (active.length === 0) return true;

    // 3) Com filtro: precisa intersectar
    const testSet = new Set(testTags);
    return active.some(t => testSet.has(t));
  } catch {
    // Fail-open: nunca bloqueia execução por bug do helper
    return true;
  }
}

export function taggedDescribe(title, tags, fn) {
  const run = shouldRun(tags);
  (run ? describe : describe.skip)(title, fn);
}

export function taggedIt(title, tags, fn) {
  const run = shouldRun(tags);
  (run ? it : it.skip)(title, fn);
}
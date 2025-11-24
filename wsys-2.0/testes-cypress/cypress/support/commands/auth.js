/* Cypress.Commands.add('login', (usuario, senha) => {
  cy.visit('/auth/login');
  cy.get('input[name="Login"]').type(usuario);
  cy.get('input[name="Senha"]').type(senha);
  cy.get('button[type="submit"]').click();

  // Aguarda a URL mudar de fato para o dashboard
  cy.location('pathname', { timeout: 20000 }).should('include', '/dashboard');

  // Aguarda o logo como confirmação de carregamento da tela
  cy.get('.header-logo > a > .logo-default', { timeout: 10000 }).should('be.visible');
});
*/

/**
 * auth.js — login robusto com:
 * - decode seguro da senha (quando vier *Dev%2C123 do Node/CI)
 * - sincronização de carregamento (intercept da API + fallback por spinner + espera do input)
 *
 * Uso:
 *   cy.login()                               // lê usuario/senha de Cypress.env()
 *   cy.login('user001', '*Dev,123')          // ou passa direto
 */

// ---------- helpers ----------
function safeDecodeURIComponent(value) {
  if (value == null || typeof value !== 'string') return value;
  const looksEncoded = /%[0-9A-Fa-f]{2}/.test(value);
  if (!looksEncoded) return value;
  try { return decodeURIComponent(value); } catch { return value; }
}

// Seletor(es) possíveis de spinner/loading (ajuste se tiver um fixo no seu front)
const SPINNER_SEL = [
  '.spinner',
  '.loading',
  '.MuiCircularProgress-root',
  '[data-testid="loading"]'
].join(', ');

// Espera desaparecer spinner SE ele existir
function waitSpinnerIfPresent() {
  cy.get('body').then($body => {
    const hasSpinner = $body.find(SPINNER_SEL).length > 0;
    if (hasSpinner) {
      cy.get(SPINNER_SEL, { timeout: 20000 }).should('not.exist');
    }
  });
}

// ---------- comando de login ----------
Cypress.Commands.add('login', (usuarioParam, senhaParam) => {
  // Leitura com fallback em ENV e decode seguro da senha
  const usuario = usuarioParam ?? Cypress.env('usuario');
  const senha   = safeDecodeURIComponent(senhaParam ?? Cypress.env('senha'));

  if (!usuario || !senha) {
    throw new Error(`Credenciais ausentes: usuario='${usuario}' senha='${senha ? '***' : ''}'`);
  }

  // Intercept para sincronizar com o carregamento do formulário
  let catalogsHit = false;
  cy.intercept('GET', '**/api/Login/getCatalogs', req => { catalogsHit = true; }).as('getCatalogs');

  cy.visit('/auth/login');

  // 1) Se a API de catálogos disparar, espera concluir
  cy.then(() => { if (catalogsHit) cy.wait('@getCatalogs', { timeout: 20000 }); });

  // 2) Fallback: se houver spinner, espera sumir
  waitSpinnerIfPresent();

  // 3) Garantia final: espera o input de Login estar visível (render completo)
  cy.get('input[name="Login"]', { timeout: 20000 }).should('be.visible');
  cy.get('input[name="Senha"]', { timeout: 20000 }).should('be.visible');

  // 4) Preenche credenciais (sem logar os valores em claro)
  cy.get('input[name="Login"]').clear().type(usuario, { log: false });
  cy.get('input[name="Senha"]').clear().type(senha,   { log: false });

  cy.get('button[type="submit"]').should('be.enabled').click();

  // Pós-login: confirma navegação e elemento-chave da dashboard
  cy.location('pathname', { timeout: 20000 }).should('include', '/dashboard');
  cy.get('.header-logo > a > .logo-default', { timeout: 15000 }).should('be.visible');
});
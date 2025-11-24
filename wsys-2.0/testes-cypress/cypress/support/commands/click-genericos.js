Cypress.Commands.add('clickActionByTitle', (textoAlvo) => {
  cy.get('button')
    .filter(':visible')
    .filter((_, btn) => {
      const title = btn.title?.toLowerCase() || '';
      const text = btn.innerText?.trim().toLowerCase() || '';
      const alvo = textoAlvo.toLowerCase();
      return title.includes(alvo) || text.includes(alvo);
    })
    .first()
    .click({ force: true });
});

Cypress.Commands.add('clicarBotaoPorTexto', (texto) => {
  cy.contains(texto)
    .should('be.visible')
    .click({ force: true });
});

import '@commands/log-commands';
import '@commands/select-genericos';
import '@commands/click-genericos';
import '@commands/input-genericos';
import 'cypress-wait-until';

export function aplicarNotaEntradaFobFL() {
  cy.log('Aplicando nota de ENTRADA na pesagem FOB...');

  cy.readFile('cypress/logs/fluxo-troca-fob-fl/tickets.json').then(({ ticketEntrada, contrato }) => {
    cy.visit('/balanca/pesagens');

    cy.preencherPorPlaceholder('Ticket', ticketEntrada.toString());
    cy.get('button').contains('Buscar').click();

    cy.waitUntil(() =>
      cy.contains('td', ticketEntrada.toString()).should('be.visible')
    );

    cy.clickActionByTitle('Aplicar');
    cy.contains('Aplicação de Ticket').should('be.visible');

    cy.clickActionByTitle('Adicionar NF');
    cy.selecionarSelectPorLabel('Tipo Nota', 'Própria');

    cy.contains('div', `Contrato ${contrato}`)
      .should('be.visible')
      .scrollIntoView()
      .click({ force: true });

    cy.contains('div', `Contrato ${contrato}`)
      .parents('[role="button"]')
      .next()
      .within(() => {
        cy.contains('CFOP').should('be.visible');
      });

    cy.get('input[placeholder="Vl. Unitário"]')
      .clear()
      .type('600000000')
      .blur();

    cy.get('input[placeholder="Vl. Subtotal"]')
      .should('not.have.value', '0,00');

    cy.contains('button', 'Salvar')
      .should('be.visible')
      .and('not.be.disabled')
      .click();

    cy.contains('button', 'Processo')
      .should('be.visible')
      .and('not.be.disabled')
      .click();

    cy.preencherPorPlaceholder('Ticket', ticketEntrada.toString(), true);
    cy.get('button').contains('Buscar').click();

    cy.contains('td', ticketEntrada.toString())
      .parents('tr')
      .within(() => {
        cy.get('button[title="Aplicação"]').should('be.visible');
      });
  });
}

export function aplicarNotaSaidaFobFL() {
  cy.log('Aplicando nota de SAÍDA na pesagem FOB...');

  cy.readFile('cypress/logs/fluxo-troca-fob-fl/tickets.json').then(({ ticketSaida }) => {
    cy.visit('/balanca/pesagens');

    cy.preencherPorPlaceholder('Ticket', ticketSaida.toString());
    cy.get('button').contains('Buscar').click();

    cy.waitUntil(() =>
      cy.contains('td', ticketSaida.toString()).should('be.visible')
    );

    cy.clickActionByTitle('Aplicar');
    cy.get('button').contains('Buscar').click();

    cy.contains('td', ticketSaida.toString())
      .parents('tr')
      .within(() => {
        cy.get('button[title="Aplicação"]').should('be.visible');
      });
  });
}

import '@commands/log-commands';
import '@commands/select-genericos';
import '@commands/click-genericos';
import '@commands/input-genericos';
import 'cypress-wait-until';

export function fAplicarNotaPesagemCifPorto(pesagem) {
  const ticket = pesagem.ticket;
  const contrato = pesagem.contrato;

  cy.visit('/balanca/pesagens');

  // Filtra pelo ticket
  cy.preencherPorPlaceholder('Ticket', ticket.toString());
  cy.get('button').contains('Buscar').click();

  // Aguarda linha com o ticket
  cy.waitUntil(() =>
    cy.contains('td', ticket.toString()).should('be.visible')
  );

  // Aplica a nota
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

  // Refaz busca para validar status final
  cy.preencherPorPlaceholder('Ticket', ticket.toString(), true);
  cy.get('button').contains('Buscar').click();

  // Verifica se virou "Aplicação"
  return cy.contains('td', ticket.toString())
    .parents('tr')
    .within(() => {
      cy.get('button[title="Aplicação"]').should('be.visible');
    });
}

import { taggedDescribe, taggedIt } from '@utils/tagged';
import '@commands/log-commands';
import '@commands/select-genericos';
import '@commands/click-genericos';
import '@commands/input-genericos';
import 'cypress-wait-until';

// Novo caminho do log ajustado para pesagem-fob-fl

let ticketEntrada;
let ticketSaida;
let contrato;

// Lê os dados uma vez antes de tudo
before(() => {
  cy.task('lerUltimoJsonDaPasta', 'cypress/logs/pesagem-fob-fl').then((pesagem) => {
    ticketEntrada = pesagem.ticketEntrada;
    ticketSaida = pesagem.ticketSaida;
    contrato = pesagem.contrato;
  });
});

taggedDescribe('Aplicação de Nota na Pesagem FOB', ['@regressivo'], () => {
  beforeEach(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
  });

  taggedIt('Aplica nota na pesagem FOB (entrada)', ['@regressivo'], () => {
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

  taggedIt('Aplica nota na pesagem FOB (saída)', ['@regressivo'], () => {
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
});

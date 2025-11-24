import { taggedDescribe, taggedIt } from '@utils/tagged';
import '@commands/log-commands';
import '@commands/select-genericos';
import '@commands/click-genericos';
import '@commands/input-genericos';
import 'cypress-wait-until';

taggedDescribe('Aplicação de Nota na Pesagem', ['@regressivo'], () => {
  beforeEach(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
  });

  taggedIt('Aplica nota na última pesagem registrada', ['@regressivo'], () => {
    cy.task('lerUltimoJsonDaPasta', 'cypress/logs/pesagem-cif-porto').then((pesagem) => {
      const ticket = pesagem.ticket;
      const contrato = pesagem.contrato;

      cy.visit('/balanca/pesagens');

      // Filtra pelo ticket
      cy.preencherPorPlaceholder('Ticket', ticket.toString());
      cy.get('button').contains('Buscar').click();

      // Aguarda linha aparecer
      cy.waitUntil(() =>
        cy.contains('td', ticket.toString()).should('be.visible')
      );

      // Clica na action "Aplicar"
      cy.clickActionByTitle('Aplicar');

      // Aguarda o modal carregar
      cy.contains('Aplicação de Ticket').should('be.visible');

      // Clica no botão "Adicionar NF"
      cy.clickActionByTitle('Adicionar NF');

      // Seleciona "Tipo Nota"
      cy.selecionarSelectPorLabel('Tipo Nota', 'Própria');

      // Clica na linha da nota correspondente ao contrato
      cy.contains('div', `Contrato ${contrato}`)
        .should('be.visible')
        .scrollIntoView()
        .click({ force: true });

      // Valida que abriu: procura "CFOP" dentro da seção expandida
      cy.contains('div', `Contrato ${contrato}`)
        .parents('[role="button"]')
        .next()
        .within(() => {
          cy.contains('CFOP').should('be.visible');
        });

      // Preenche o campo "Vl. Unitário" com 600000000
      cy.get('input[placeholder="Vl. Unitário"]')
        .clear()
        .type('600000000')
        .blur();

      // Aguarda "Vl. Subtotal" mudar de 0,00
      cy.get('input[placeholder="Vl. Subtotal"]')
        .should('not.have.value', '0,00');

      // Clica em "Salvar"
      cy.contains('button', 'Salvar')
        .should('be.visible')
        .and('not.be.disabled')
        .click();

      // Clica em "Processo"
      cy.contains('button', 'Processo')
        .should('be.visible')
        .and('not.be.disabled')
        .click();

      // 🔁 Refaz a busca para garantir atualização
      cy.preencherPorPlaceholder('Ticket', ticket.toString(), true); // true = forçar clear
      cy.get('button').contains('Buscar').click();

      // ✅ Agora a action deve ter mudado para "Aplicação"
      cy.contains('td', ticket.toString())
        .parents('tr')
        .within(() => {
          cy.get('button[title="Aplicação"]').should('be.visible');
        });
    });
  });
});

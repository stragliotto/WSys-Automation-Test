import { taggedDescribe, taggedIt } from '@utils/tagged';
import { obterPeriodoEntrega } from '@utils/date-utils';
import '@commands/log-commands';
import '@commands/click-genericos';

taggedDescribe('Pedidos', ['@critico', '@regressivo'], () => {
  beforeEach(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
  });

  taggedIt('Liberar pedido vinculado ao último contrato criado', ['@critico'], () => {
    cy.task('lerUltimoJsonDosLogsGerais').then((contrato) => {
      const numeroContrato = contrato.numero;
      expect(numeroContrato, 'Número do contrato lido do JSON').to.exist;

      cy.visit('/faturamento/pedidos');

      // Preenche e busca o contrato
      cy.get('input[placeholder="Contrato"]').clear().type(numeroContrato);
      cy.get('button').contains('Buscar').click();

      // Aguarda exibição no grid
      cy.contains('td', numeroContrato).should('exist').parents('tr').within(() => {
        cy.get('td').eq(1).invoke('text').then((status) => {
          if (status.trim().toLowerCase() !== 'liberado') {
            // Intercepta as requisições da liberação
            cy.intercept('POST', '/api/faturamento/pedido/bloquearOuLiberar').as('liberarPedido');
            cy.intercept('GET', /\/api\/faturamento\/pedido.*Nr_Contrato=\d+/).as('buscarPedidoAtualizado');

            // Clica na action
            cy.clickActionByTitle('Bloquear/Liberar');

            // Espera resposta da liberação e atualização do grid
            cy.wait('@liberarPedido').its('response.statusCode').should('eq', 200);
            cy.wait('@buscarPedidoAtualizado').its('response.statusCode').should('eq', 200);
          }
        });
      });

      // Captura o número do pedido após a liberação
      cy.get('table tbody tr').first().find('td').eq(0).invoke('text').then((numeroPedido) => {
        cy.salvarEvidencia('pedido-liberado', {
          contrato: numeroContrato,
          pedido: numeroPedido.trim(),
          usuario: Cypress.env('usuario'),
          criadoEm: new Date().toISOString()
        });
      });
    });
  });
});

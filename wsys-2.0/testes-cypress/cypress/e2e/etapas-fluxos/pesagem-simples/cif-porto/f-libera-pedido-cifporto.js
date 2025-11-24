import { obterPeriodoEntrega } from '@utils/date-utils';
import '@commands/log-commands';
import '@commands/click-genericos';

export async function fLiberaPedidoCifPorto() {
  return cy.task('lerUltimoJsonDaPasta', 'cypress/logs/fluxo-cif-porto').then((contrato) => {
    const numeroContrato = contrato.numero;
    expect(numeroContrato, 'Número do contrato lido do JSON').to.exist;

    cy.visit('/faturamento/pedidos');

    cy.get('input[placeholder="Contrato"]').clear().type(numeroContrato);
    cy.get('button').contains('Buscar').click();

    // Aguarda exibição no grid
    cy.contains('td', numeroContrato).should('exist').parents('tr').within(() => {
      cy.get('td').eq(1).invoke('text').then((status) => {
        if (status.trim().toLowerCase() !== 'liberado') {
          cy.intercept('POST', '/api/faturamento/pedido/bloquearOuLiberar').as('liberarPedido');
          cy.intercept('GET', /\/api\/faturamento\/pedido.*Nr_Contrato=\d+/).as('buscarPedidoAtualizado');

          cy.clickActionByTitle('Bloquear/Liberar');

          cy.wait('@liberarPedido').its('response.statusCode').should('eq', 200);
          cy.wait('@buscarPedidoAtualizado').its('response.statusCode').should('eq', 200);
        }
      });
    });

    // Captura e salva evidência do pedido
    return cy.get('table tbody tr').first().find('td').eq(0).invoke('text').then((numeroPedido) => {
      cy.salvarEvidencia('pedido-liberado', {
        contrato: numeroContrato,
        pedido: numeroPedido.trim(),
        usuario: Cypress.env('usuario'),
        criadoEm: new Date().toISOString(),
      });
    });
  });
}

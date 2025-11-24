import '@commands/log-commands';
import '@commands/click-genericos';

export function liberarPedidoUltimoContrato() {
  cy.log('Liberando pedido vinculado ao último contrato criado...');

  cy.task('lerUltimoJsonDosLogsGerais').then((contrato) => {
    const numeroContrato = contrato.numero;
    expect(numeroContrato, 'Número do contrato lido do JSON').to.exist;

    cy.visit('/faturamento/pedidos');

    cy.get('input[placeholder="Contrato"]').clear().type(numeroContrato);
    cy.get('button').contains('Buscar').click();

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

    cy.get('table tbody tr').first().find('td').eq(0).invoke('text').then((numeroPedido) => {
      cy.salvarEvidencia('pedido-liberado', {
        contrato: numeroContrato,
        pedido: numeroPedido.trim(),
        empresa: '0009 - WSYS - SORRISO',
        usuario: Cypress.env('usuario'),
        criadoEm: new Date().toISOString()
      });
    });
  });
}

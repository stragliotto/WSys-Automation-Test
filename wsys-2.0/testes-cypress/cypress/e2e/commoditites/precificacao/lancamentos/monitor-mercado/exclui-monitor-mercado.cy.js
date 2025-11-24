describe('Monitor de Mercado - Exclusão de grupo monitorado', () => {
  const empresa = '0009 - WSYS - SORRISO';
  const produto = '0000001 - SOJA';

  before(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
    cy.visit('/graos/monitormercado');

    cy.selecionarOpcao('Empresa', empresa);
    cy.selecionarOpcao('Produto', produto);

    cy.contains('button', 'Buscar').should('be.enabled').click();
    cy.get('table tbody tr', { timeout: 10000 }).should('have.length.greaterThan', 0);

    cy.get('a[role="tab"]').contains('Monitor').should('be.visible').click();
    cy.get('table tbody tr', { timeout: 10000 }).should('have.length.greaterThan', 0);
  });

  it('Exclui o primeiro grupo de monitoramento listado', () => {
    cy.intercept('POST', '/api/graos/monitormercado/removeCacheGrupoPrice').as('removeGrupo');

    // Usa a primeira linha da tabela
    cy.get('table tbody tr').first().then(($linha) => {
      const index = $linha.index();

      // Clica no botão "Excluir" correspondente
      cy.get('button[title="Excluir"]').eq(index).click();

      // Aguarda a requisição da exclusão
      cy.wait('@removeGrupo').its('response.statusCode').should('eq', 200);
      
    });
  });
});

describe('Relatório - Notas Fiscais (Entrada/Saída)', () => {
  const prefixoPdf = 'RelNotasFiscais_';
  const prefixoExcel = 'RelNotasFiscais_';

  it('Gera e valida relatórios PDF e Excel com filtro de data', () => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
    cy.visit('/faturamento/notafiscals');

    // Clica em Buscar
    cy.contains('button', 'Buscar').click();

    // Exporta Excel
    cy.contains('button', 'Exportar Excel').click();

    // Valida Excel
    cy.task('validarRelatoriosExternamente', {
      pasta: 'cypress/downloads',
      prefixo: prefixoExcel,
      tipo: 'excel'
    }).then((resultado) => {
      expect(resultado.valido).to.be.true;
    });

    // Exporta PDF
    cy.contains('button', 'Relatório').click();

    // Valida PDF
    cy.task('validarRelatoriosExternamente', {
      pasta: 'cypress/downloads',
      prefixo: prefixoPdf,
      tipo: 'pdf'
    }).then((resultado) => {
      expect(resultado.valido).to.be.true;
    });
  });
});

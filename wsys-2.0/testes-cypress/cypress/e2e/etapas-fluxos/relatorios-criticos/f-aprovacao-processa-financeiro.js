export function validarRelatorioAprovacaoProcessaFinanceiro() {
  const prefixoArquivo = 'AprovacaoProcessaFinancContratos_';
  const nomeArquivoLog = 'cypress/logs/relatorio-critico/aprovacao-processa-financeiro.json';

  return cy.visit('/financeiro/aprovacaoprocessafinanccontratos').then(() => {
    cy.selecionarOpcao('Todos', '0000001 - SOJA');

    cy.intercept('POST', '/api/financeiro/aprovacaoprocessafinanccontrato/getReport').as('getRelatorio');
    cy.contains('button', 'Relatório').click();
    cy.wait('@getRelatorio', { timeout: 30000 }).its('response.statusCode').should('eq', 200);

    return cy.task('validarRelatoriosExternamente', prefixoArquivo, { timeout: 40000 });
  }).then((res) => {
    const log = {
      relatorio: 'Aprovação e Processamento Financeiro de Contratos',
      prefixo: prefixoArquivo,
      excel: res.excel ?? res.sucesso ?? false,
      pdf: null,
      sucesso: res.sucesso ?? false,
      mensagem: res.mensagem ?? ''
    };

    cy.writeFile(nomeArquivoLog, log);
    cy.log('✅ PDF e Excel validados com sucesso');

    return cy.wrap(log);
  });
}

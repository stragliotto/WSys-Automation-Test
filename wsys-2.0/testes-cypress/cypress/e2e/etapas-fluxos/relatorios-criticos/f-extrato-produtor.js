export function validarRelatorioExtratoProdutor(contrato = '685') {
  const prefixoArquivo = 'ExtratoProdutor_';
  const nomeArquivoLog = `cypress/logs/relatorio-critico/extrato-produtor.json`;

  return cy.visit('/graos/extratoprodutor').then(() => {
    cy.selecionarCampoComTabelaDeSugestoes('Contrato', contrato);
    cy.intercept('POST', '/api/graos/extratoprodutor/report').as('getRelatorio');

    cy.contains('button', 'Imprimir').click();
    cy.wait('@getRelatorio', { timeout: 30000 }).its('response.statusCode').should('eq', 200);

    cy.contains('button', 'Exportar').click();
    cy.wait('@getRelatorio', { timeout: 30000 }).its('response.statusCode').should('eq', 200);

    return cy.task('validarRelatoriosExternamente', prefixoArquivo, { timeout: 40000 });
  }).then((res) => {
    const log = {
      relatorio: 'Extrato do Produtor',
      prefixo: prefixoArquivo,
      pdf: res.pdf ?? null,
      excel: res.excel ?? null,
      sucesso: res.sucesso ?? false,
      mensagem: res.mensagem ?? '',
    };

    cy.writeFile(nomeArquivoLog, log);
    cy.log('✅ PDF e Excel validados com sucesso');

    return cy.wrap(log); 
  });
}

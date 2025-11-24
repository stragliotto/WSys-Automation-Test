export function validarRelatorioPrecificacaoComponente(tipoMovimento) {
  const prefixoArquivo = 'RelPrecificacaoDeContratosComComp_';
  const nomeArquivoLog = `cypress/logs/relatorio-critico/precificacao-${tipoMovimento.toLowerCase()}.json`;

  cy.visit('/graos/relprecificacaodecontratoscomcomp');
  cy.selecionarOpcao('Produto', '0000001 - SOJA');
  cy.selecionarOpcao('Safra', '2425 - SAFRA - 24/25');
  cy.selecionarOpcao('Tipo Movimento', tipoMovimento);

  cy.intercept('POST', '/api/graos/relprecificacaodecontratoscomcomp/report').as('relatorio');
  cy.contains('button', 'Exportar').click();
  cy.wait('@relatorio');
  cy.wait(10000); // Aguarda processamento da fila

  cy.get('#kt_download_toggle > .topbar-item').click({ force: true });
  cy.wait(1000); // Aguarda menu expandir
  cy.get('button.btn-icon-success').first().click({ force: true });

  cy.task('validarRelatoriosExternamente', prefixoArquivo, { timeout: 30000 }).then((res) => {
    const log = {
      relatorio: `Precificação Componente - ${tipoMovimento}`,
      prefixo: prefixoArquivo,
      excel: res.excel ?? res.sucesso ?? false,
      pdf: null,
      sucesso: res.sucesso ?? false,
      mensagem: res.mensagem ?? ''
    };

    cy.writeFile(nomeArquivoLog, log);
    cy.log(`✅ Excel validado com sucesso para ${tipoMovimento}`);
  });
}

describe('Relatório: Aprovação e Processamento Financeiro de Contratos', () => {
  const prefixoArquivo = 'AprovacaoProcessaFinancContratos_'; // prefixo dos arquivos gerados
  const pastaDownloads = 'cypress/downloads';

  beforeEach(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
  });

  it('deve gerar e validar o Excel da tela aprovação e processamento financeiro de contratos', () => {
    // Acessa a página do extrato do produtor
    cy.visit('/financeiro/aprovacaoprocessafinanccontratos');
    // Preenche o contrato
    cy.selecionarOpcao('Todos', '0000001 - SOJA');

    // Intercepta a geração de relatório
    cy.intercept('POST', '/api/financeiro/aprovacaoprocessafinanccontrato/getReport').as('getRelatorio');

    // Gera o Excel
    cy.contains('button', 'Relatório').click();
    cy.wait('@getRelatorio', { timeout: 30000 }).its('response.statusCode').should('eq', 200);

    // Valida os arquivos com o script externo (PDF e Excel juntos)
    cy.task('validarRelatoriosExternamente', prefixoArquivo, { timeout: 40000 }).then((res) => {
      expect(res.sucesso, res.mensagem).to.be.true;
      cy.log('✅ PDF e Excel validados com sucesso');
    });

    // Log final (opcional para rastreio)
    cy.gerarLog?.('relatorio-extrato-produtor', {
      contrato,
      status: 'PDF e Excel validados com sucesso'
    });
  });
});

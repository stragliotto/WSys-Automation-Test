// Esse aquivo serve como base para os testes de geração e validação de relatórios no wsys.
// Aqui pelo cypress, ficamos limitados a testar a geração do relatório
// Precisei criar um comando customizado para validar os arquivos gerados, pois o Cypress não consegue ler arquivos PDF e Excel diretamente.
// A task customizada 'validarRelatoriosExternamente' deve ser implementado no arquivo

describe('Relatório: Extrato do Produtor', () => {
  const contrato = '685';
  const prefixoArquivo = 'ExtratoProdutor_'; // prefixo dos arquivos gerados
  const pastaDownloads = 'cypress/downloads';

  beforeEach(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
  });

  it('deve gerar e validar o PDF e o Excel do extrato do produtor', () => {
    // Acessa a página do extrato do produtor
    cy.visit('/graos/extratoprodutor');
    // Preenche o contrato
    cy.selecionarCampoComTabelaDeSugestoes('Contrato', contrato);

    // Intercepta a geração de relatório
    cy.intercept('POST', '/api/graos/extratoprodutor/report').as('getRelatorio');

    // Gera o PDF
    cy.contains('button', 'Imprimir').click();
    cy.wait('@getRelatorio', { timeout: 30000 }).its('response.statusCode').should('eq', 200);

    // Gera o Excel
    cy.contains('button', 'Exportar').click();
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

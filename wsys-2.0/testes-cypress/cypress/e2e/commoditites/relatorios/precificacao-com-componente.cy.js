describe('Relatório - Precificação de Contratos (Componente)', () => {
  const filtros = ['Entrada', 'Saída'];
  const prefixoArquivo = 'RelPrecificacaoDeContratosComComp_';

  filtros.forEach((tipoMovimento) => {
    it(`Gera e valida relatório Excel - ${tipoMovimento}`, () => {
      cy.login(Cypress.env('usuario'), Cypress.env('senha'));
      cy.visit('/graos/relprecificacaodecontratoscomcomp');

      cy.selecionarOpcao('Produto', '0000001 - SOJA');
      cy.selecionarOpcao('Safra', '2425 - SAFRA - 24/25');
      cy.selecionarOpcao('Tipo Movimento', tipoMovimento);

      cy.intercept('POST', '/api/graos/relprecificacaodecontratoscomcomp/report').as('relatorio');

      cy.contains('button', 'Exportar').click();
      cy.wait('@relatorio');

      // Aguarda o sumiço da mensagem e o botão da nuvem ficar funcional
      cy.wait(10000);

      cy.get('#kt_download_toggle > .topbar-item').click({ force: true });

      cy.wait(1000); // Dá tempo pro menu abrir

      cy.get('button.btn-icon-success').first().click({ force: true });

      cy.task('validarRelatoriosExternamente', prefixoArquivo, { timeout: 30000 }).then((res) => {
        expect(res.sucesso, res.mensagem).to.be.true;
        cy.log(`✅ Excel validado com sucesso para ${tipoMovimento}`);
      });
    });
  });
});

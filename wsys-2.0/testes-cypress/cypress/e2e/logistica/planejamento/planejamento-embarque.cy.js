import { taggedDescribe, taggedIt } from '../../../support/utils/tagged';
import '../../../support/commands/log-commands';

taggedDescribe('Planejamento de Embarque', ['@embarque'], () => {
  beforeEach(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
  });

  taggedIt('Acessa planejamento e clica em Planejar para o contrato mais recente', ['@embarque'], () => {
    cy.task('lerUltimoJsonDosLogsGerais').then((dadosContrato) => {
      const numeroContrato = dadosContrato.numero;
      cy.log(`Usando contrato: ${numeroContrato}`);

      cy.visit('/logistica/planejamentodeembarques');

      // Preenche o campo "Contrato"
      cy.preencherPorPlaceholder('Contrato', numeroContrato);

      // Clica em Buscar
      cy.wait(1000); // Aguarda 1 segundo para garantir que o campo foi preenchido
      cy.contains('button', 'Buscar').click();

      // Aguarda a linha com o contrato aparecer
      cy.contains('td', numeroContrato, { timeout: 10000 })
        .should('be.visible')
        .parents('tr')
        .within(() => {
      // Usa o comando personalizado
      cy.clickActionByTitle('Planejar');
        });
      // Clica no botão "+ Adicionar"
      cy.clicarBotaoPorTexto('Adicionar');

      // Preenche os campos necessários
      cy.preencherPorPlaceholder('Valor Planejamento (TON)', '12000');
      cy.preencherPorPlaceholder('% Desvio Padrão', '100');
      cy.contains('button', 'Salvar').click();
      

    });
  });
});

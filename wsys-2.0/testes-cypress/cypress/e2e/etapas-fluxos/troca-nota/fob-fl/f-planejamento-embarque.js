import '@commands/log-commands';

export function planejamentoEmbarque() {
  cy.log('Executando planejamento de embarque...');

  cy.task('lerUltimoJsonDosLogsGerais').then((dadosContrato) => {
    const numeroContrato = dadosContrato.numero;
    cy.log(`Usando contrato: ${numeroContrato}`);

    cy.visit('/logistica/planejamentodeembarques');

    cy.preencherPorPlaceholder('Contrato', numeroContrato);

    cy.wait(1000);
    cy.contains('button', 'Buscar').click();

    cy.contains('td', numeroContrato, { timeout: 10000 })
      .should('be.visible')
      .parents('tr')
      .within(() => {
        cy.clickActionByTitle('Planejar');
      });

    cy.clicarBotaoPorTexto('Adicionar');

    cy.preencherPorPlaceholder('Valor Planejamento (TON)', '12000');
    cy.preencherPorPlaceholder('% Desvio Padrão', '100');
    cy.contains('button', 'Salvar').click();
  });
}

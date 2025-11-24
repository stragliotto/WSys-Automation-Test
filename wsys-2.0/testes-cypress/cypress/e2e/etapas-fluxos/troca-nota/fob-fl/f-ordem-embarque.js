import '@commands/log-commands';

export function ordemEmbarque() {
  cy.log('Cadastrando ordem de embarque com base no contrato mais recente...');

  cy.task('lerUltimoJsonDosLogsGerais').then((dadosContrato) => {
    const numeroContrato = String(dadosContrato.numero?.value || dadosContrato.numero);
    const tipoContrato = String(dadosContrato.tipo || '').toUpperCase();

    cy.log(`🧾 Contrato: ${numeroContrato} | Tipo: ${tipoContrato}`);
    cy.visit('/logistica/ordemdeembarques');

    cy.preencherPorPlaceholder('Contrato', numeroContrato);
    cy.contains('button', 'Buscar').click();

    cy.contains('td', numeroContrato, { timeout: 10000 })
      .should('be.visible')
      .parents('tr')
      .within(() => {
        cy.clickActionByTitle('Ordem');
      });

    cy.get('body', { timeout: 10000 }).should(($body) => {
      const campo = $body.find('input#NM_Transportadora');
      expect(campo.length, 'Campo NM_Transportadora visível no DOM').to.be.greaterThan(0);
    });
    cy.get('#NM_Transportadora', { timeout: 10000 }).should('be.visible');

    cy.preencherAutocompleteMUI2({
      selector: '#NM_Transportadora',
      valorDigitado: '1500',
    });

    cy.selecionarOpcaoPorIndice('Condição de Pagamento', 0);
    cy.preencherPorPlaceholder('Quantidade Transportadora', '10000');
    cy.clicarBotaoPorTexto('Adicionar');
    cy.preencherPorPlaceholder2('Valor Frete (TON)', '12000', 1);
    cy.get('.pt-7 > .btn').contains('Adicionar').click({ force: true });
    cy.clicarBotaoPorTexto('Salvar');
  });
}

import '@commands/log-commands';

export function liberarEmbarque() {
  cy.log('Liberando embarque com base no contrato mais recente...');

  cy.task('lerUltimoJsonDosLogsGerais').then((dadosContrato) => {
    const numeroContrato = dadosContrato.numero;
    const tipoContrato = dadosContrato.tipo?.toUpperCase(); // CIF ou FOB

    cy.log(`Contrato: ${numeroContrato} | Tipo: ${tipoContrato}`);
    cy.visit('/logistica/liberacaoembarques');

    cy.preencherPorPlaceholder('Contrato', numeroContrato);
    cy.contains('button', 'Buscar').click();

    cy.contains('td', numeroContrato, { timeout: 10000 })
      .should('be.visible')
      .parents('tr')
      .within(() => {
        cy.contains('button', 'Liberar Compra').click();
      });

    cy.get('.modal-content', { timeout: 10000 }).should('be.visible');

    const labelCampoSelect = tipoContrato === 'FOB'
      ? 'Local Embarque/Desembarque'
      : 'Local Destino';

    cy.log(`Preenchendo campo: ${labelCampoSelect}`);
    cy.selecionarPrimeiraOpcaoSelectCustomPorLabel(labelCampoSelect);

    cy.intercept('POST', '**/liberacaoembarque/saveCompra').as('salvarLiberacao');

    cy.get('#QTD_EmbarcarLiberacaoCompra')
      .invoke('val')
      .then((qtdEmbarcar) => {
        cy.get('input[placeholder="Qtd. à Liberar (KG)"]')
          .first()
          .should('be.visible')
          .clear({ force: true })
          .type(qtdEmbarcar, { delay: 10 });

        cy.get('input[placeholder="Cadência Diária (TON)"]')
          .first()
          .should('be.visible')
          .clear({ force: true })
          .type('10', { delay: 10 });

        cy.contains('button', 'Salvar').click();
        cy.wait('@salvarLiberacao', { timeout: 10000 })
          .its('response.statusCode')
          .should('eq', 200);
      });
  });
}

import { taggedDescribe, taggedIt } from '../../../support/utils/tagged';
import '../../../support/commands/log-commands';

taggedDescribe('Liberação de Embarque', ['@embarque'], () => {
  beforeEach(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
  });

  taggedIt('Libera embarque com base no contrato mais recente (CIF ou FOB)', ['@embarque'], () => {
    cy.task('lerUltimoJsonDosLogsGerais').then((dadosContrato) => {
      const numeroContrato = dadosContrato.numero;
      const tipoContrato = dadosContrato.tipo?.toUpperCase(); // CIF ou FOB

      cy.log(`Contrato: ${numeroContrato} | Tipo: ${tipoContrato}`);
      cy.visit('/logistica/liberacaoembarques');

      cy.preencherPorPlaceholder('Contrato', numeroContrato);
      cy.contains('button', 'Buscar').click();

      // Clica no botão "Liberar Compra"
      cy.contains('td', numeroContrato, { timeout: 10000 })
        .should('be.visible')
        .parents('tr')
        .within(() => {
          cy.contains('button', 'Liberar Compra').click();
        });

      cy.get('.modal-content', { timeout: 10000 }).should('be.visible');

      // Campo que muda entre CIF e FOB
      const labelCampoSelect = tipoContrato === 'FOB'
        ? 'Local Embarque/Desembarque'
        : 'Local Destino';

      cy.log(`Preenchendo campo: ${labelCampoSelect}`);
      cy.selecionarPrimeiraOpcaoSelectCustomPorLabel(labelCampoSelect);

      // Intercepta POST
      cy.intercept('POST', '**/liberacaoembarque/saveCompra').as('salvarLiberacao');

      // Preenche campos obrigatórios
      cy.get('#QTD_EmbarcarLiberacaoCompra')
        .invoke('val')
        .then((qtdEmbarcar) => {
          // Qtde a Liberar
          cy.get('input[placeholder="Qtd. à Liberar (KG)"]')
            .first()
            .should('be.visible')
            .clear({ force: true })
            .type(qtdEmbarcar, { delay: 10 });

          // Cadência Diária (TON) - sempre é esse campo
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
  });
});

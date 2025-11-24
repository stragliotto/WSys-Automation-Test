import { taggedDescribe, taggedIt } from '../../../support/utils/tagged';
import '../../../support/commands/log-commands';

taggedDescribe('Liberação de Embarque', ['@embarque'], () => {
  beforeEach(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
  });

  taggedIt('Cadastra ordem de embarque com base no contrato mais recente (CIF ou FOB)', ['@embarque'], () => {
    cy.task('lerUltimoJsonDosLogsGerais').then((dadosContrato) => {
      const numeroContrato = String(dadosContrato.numero?.value || dadosContrato.numero);
      const tipoContrato = String(dadosContrato.tipo || '').toUpperCase();

      cy.log(`🧾 Contrato: ${numeroContrato} | Tipo: ${tipoContrato}`);
      cy.visit('/logistica/ordemdeembarques');

      // Preenche o campo "Contrato"
      cy.preencherPorPlaceholder('Contrato', numeroContrato);

      // Clica em Buscar
      cy.contains('button', 'Buscar').click();

      // Aguarda a linha do contrato aparecer e clica na ação "Ordem"
      cy.contains('td', numeroContrato, { timeout: 10000 })
        .should('be.visible')
        .parents('tr')
        .within(() => {
          cy.clickActionByTitle('Ordem');
        });

      // Aguarda o input de Transportadora ser renderizado corretamente
      cy.get('body', { timeout: 10000 }).should(($body) => {
        const campo = $body.find('input#NM_Transportadora');
        expect(campo.length, 'Campo NM_Transportadora visível no DOM').to.be.greaterThan(0);
      });
      cy.get('#NM_Transportadora', { timeout: 10000 }).should('be.visible');

        // Preenche o campo Transportadora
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
  });
});

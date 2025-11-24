import { obterPeriodoEntrega } from '@utils/date-utils';
import '@commands/log-commands';

export function criarContratoFob() {
  cy.log('Criando contrato FOB...');
  
  cy.visit('/graos/contratos');

  cy.get('button').contains('Novo').should('be.visible').click();

  cy.selecionarSelectPadrao('TP_Movimento', 'E');
  cy.selecionarOpcao('Produto', /^SOJA$/);
  cy.selecionarOpcao('Finalidade', 'Exportação');
  cy.selecionarOpcao('Tipo Contrato', 'Fixo Futuro');
  cy.selecionarOpcao('Moeda', 'BRL');
  cy.selecionarOpcao('Empresa', /0009/);
  cy.selecionarOpcao('Safra', /2425/);

  const { dataInicio, dataFinal } = obterPeriodoEntrega();
  cy.get('input[name="DT_InicioEntrega"]').type(dataInicio);
  cy.get('input[name="DT_FinalEntrega"]').type(dataFinal);
  cy.get('#QTD_Contrato').clear().type('10000');
  cy.selecionarSelectPadrao('TP_Frete', 'FOB');

  cy.get('input[placeholder="Cidade Origem"]').type('sorriso');
  cy.contains('li', 'SORRISO').click();

  cy.get('input[id=VL_Proposto]').type('12000');

  cy.get('#btnCalculaCorredorEntregaPrecosFixos').click();
  cy.get('button[title="Alocar"]').first().click();
  cy.get('#formAlocarFixo > .mt-2 > .btn').click({ force: true });

  cy.get('input[placeholder="Cliente/Fornecedor"]').type('idecio angelo');
  cy.contains('li', '0000000095').click();

  cy.selecionarOpcaoPorIndice('Negociador', 0);
  cy.selecionarOpcaoPorIndice('Região Negócio', 2);
  cy.get(':nth-child(10) > :nth-child(7) > .form-control').select('RE');

  cy.intercept('POST', '**/gravarContratoFixoLote').as('postContrato');
  cy.get('button').contains('Salvar').should('be.enabled').click();

  cy.wait('@postContrato').then((interception) => {
    const { statusCode, body } = interception.response;

    if (statusCode !== 200) {
      cy.salvarEvidencia('erro-api', {
        statusCode,
        body,
        mensagem: 'Erro ao salvar contrato via API.'
      });
      throw new Error('Erro ao salvar contrato (API)');
    }

    const numeroContrato = body?.Nr_Contrato || 'NÃO_IDENTIFICADO';

    const dadosContrato = {
      tipo: 'FOB',
      numero: numeroContrato,
      empresa: '0009 - WSYS - SORRISO',
      criadoEm: new Date().toISOString(),
      usuario: Cypress.env('usuario')
    };

    cy.salvarEvidencia('sucesso', dadosContrato);
    cy.writeFile('cypress/fixtures/contratos/fob.json', dadosContrato);
  });

  cy.get('button').contains('Novo', { timeout: 15000 }).should('be.visible');
}

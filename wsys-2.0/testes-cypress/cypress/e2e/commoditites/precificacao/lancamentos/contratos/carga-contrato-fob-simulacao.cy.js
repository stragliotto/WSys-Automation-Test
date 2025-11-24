// Teste exclusivo para simulações em lote via script externo

import { obterPeriodoEntrega } from '../../../../../support/utils/date-utils';

describe('Contratos', () => {
  beforeEach(() => {
    let senha = Cypress.env('senha') || '';
    if (senha.includes('%2C')) senha = decodeURIComponent(senha);
    cy.login(Cypress.env('usuario'), senha);
  });

  it('Simulação: Lançar contrato FOB (10k KG, compra, soja, 24/25)', () => {
    const usuario = Cypress.env('usuario');
    const logDir = `logs/run-multi/${usuario}`;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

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

    cy.intercept('POST', '**/api/graos/contrato/gravarContratoFixoLote').as('salvarContrato');

    cy.get('button').contains('Salvar').should('be.enabled').click();

    cy.wait('@salvarContrato').then(({ request, response }) => {
      const status = response?.statusCode;
      const contratoApi = response?.body?.Nr_Contrato;
      const contratoPostado = request?.body?.Nr_Contrato || 'não informado';

      if (!status || status >= 400) {
        cy.writeFile(`${logDir}/erro-api-${timestamp}.json`, {
          usuario,
          status,
          contratoPostado,
          resposta: response?.body || 'sem corpo',
          criadoEm: new Date().toISOString()
        });

        cy.screenshot(`${logDir}/ErroAPI-${timestamp}`);
        throw new Error(`❌ Erro ao salvar contrato. Status: ${status}`);
      }

      // Espera voltar pro grid e tenta confirmar contrato
      cy.get('button').contains('Novo').should('be.visible');

      cy.wait(1000); // aguarda grid carregar
      cy.get('table tbody tr').first().find('td').eq(1).invoke('text').then((texto) => {
        const contratoVisual = texto.trim();

        if (!contratoVisual || contratoVisual === '') {
          cy.writeFile(`${logDir}/erro-grid-${timestamp}.json`, {
            usuario,
            contratoApi,
            contratoPostado,
            motivo: 'Contrato não apareceu no grid após salvar',
            criadoEm: new Date().toISOString()
          });

          cy.screenshot(`${logDir}/ErroGrid-${timestamp}`);
          throw new Error('❌ Contrato não localizado no grid');
        }

        // Sucesso total
        cy.writeFile(`${logDir}/sucesso-${timestamp}.json`, {
          usuario,
          contrato: contratoVisual,
          contratoApi,
          criadoEm: new Date().toISOString()
        });

        cy.screenshot(`${logDir}/Sucesso-${timestamp}`);
      });
    });
  });
});

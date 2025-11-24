import { taggedDescribe, taggedIt } from '../../../../../support/utils/tagged';
import { obterPeriodoEntrega } from '../../../../../support/utils/date-utils';
import '../../../../../support/commands/log-commands';
import contratoFOBfixar from '../../../../../fixtures/contratos/fob-afixar.json';

taggedDescribe('Contratos', ['@critico', '@regressivo'], () => {
  beforeEach(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
  });

  taggedIt('Lançar contrato FOB', ['@critico'], () => {
    const dados = contratoFOBfixar;

    cy.visit('/graos/contratos');
    cy.contains('button', 'Novo').should('be.visible').click();

    cy.selecionarSelectPadrao('TP_Movimento', dados.tipoMovimento);
    cy.selecionarOpcao('Produto', new RegExp(`^${dados.produto}$`));
    cy.selecionarOpcao('Finalidade', dados.finalidade);
    cy.selecionarOpcao('Tipo Contrato', dados.tipoContrato);
    cy.selecionarOpcao('Moeda', dados.moeda);
    cy.selecionarOpcao('Empresa', new RegExp(dados.empresa));
    cy.selecionarOpcao('Safra', new RegExp(dados.safra));

    const { dataInicio, dataFinal } = obterPeriodoEntrega();
    cy.get('input[name="DT_InicioEntrega"]').type(dataInicio);
    cy.get('input[name="DT_FinalEntrega"]').type(dataFinal);

    cy.get('#QTD_Contrato').clear().type(dados.quantidade);
    cy.selecionarSelectPadrao('TP_Frete', dados.tipoFrete);

    cy.get('input[placeholder="Cidade Origem"]').type(dados.cidadeOrigem.textoBusca);
    cy.contains('li', dados.cidadeOrigem.nomeLista).click();

    // cy.get('input[id=VL_Proposto]').type(dados.valorProposto);

    cy.get('#btnFormLoteLogisticaContrato').click();

    cy.get('button[title="Alocar"]').first().click();
    // Percorre cada linha do tbody
    // (opcional) se o cálculo dispara a cada edição, alias pra sincronizar antes de salvar
    cy.intercept('POST', '/api/gras/contrato/calculaFixacaoGrupoComponente').as('calc');

    // Garante que o painel do modal está visível
    cy.get('.MuiDialog-paper').should('be.visible').within(() => {
      // opção 1: semântico (submit do form do modal)
      cy.get('form').find('button[type="submit"]')
        .should('be.visible')
        .and('not.be.disabled')
        .scrollIntoView()
        .click({ force: true }); // force ajuda contra overlay/anim do MUI
    });


    //cy.get('#formAlocarFixo > .mt-2 > .btn').click({ force: true });

    cy.get('input[placeholder="Cliente/Fornecedor"]').type(dados.cliente.nomeBusca);
    cy.contains('li', dados.cliente.codigoLista).click();

    cy.selecionarOpcaoPorIndice('Negociador', dados.negociadorIndex);
    cy.selecionarOpcaoPorIndice('Região Negócio', dados.regiaoIndex);
    cy.get(':nth-child(10) > :nth-child(7) > .form-control').select(dados.tipoEntrega);

    cy.intercept('POST', '**/contrato').as('postContrato');
    cy.contains('button', 'Salvar').should('be.enabled').click();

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
        tipo: dados.tipoFrete,
        numero: numeroContrato,
        empresa: dados.empresa,
        criadoEm: new Date().toISOString(),
        usuario: Cypress.env('usuario')
      };

      cy.salvarEvidencia('sucesso', dadosContrato);
    });

    cy.contains('button', 'Novo', { timeout: 15000 }).should('be.visible');
  });
});


import { obterPeriodoEntrega } from '@utils/date-utils';
import '@commands/log-commands';
import dadosContrato from '../../../../fixtures/contratos/cif-porto-fixo.json';

export function fCriarContratoCifPorto() {
  const { dataInicio, dataFinal } = obterPeriodoEntrega();

  cy.visit('/graos/contratos');
  cy.contains('button', 'Novo').should('be.visible').click();

  cy.selecionarSelectPadrao('TP_Movimento', dadosContrato.tipoMovimento);
  cy.selecionarOpcao('Produto', new RegExp(`^${dadosContrato.produto}$`));
  cy.selecionarOpcao('Finalidade', dadosContrato.finalidade);
  cy.selecionarOpcao('Tipo Contrato', dadosContrato.tipoContrato);
  cy.selecionarOpcao('Moeda', dadosContrato.moeda);
  cy.selecionarOpcao('Empresa', new RegExp(dadosContrato.empresa));
  cy.selecionarOpcao('Safra', new RegExp(dadosContrato.safra));

  cy.get('input[name="DT_InicioEntrega"]').type(dataInicio);
  cy.get('input[name="DT_FinalEntrega"]').type(dataFinal);
  cy.get('#QTD_Contrato').clear().type(dadosContrato.quantidade);
  cy.selecionarSelectPadrao('TP_Frete', dadosContrato.tipoFrete);

  cy.get('input[placeholder="Cidade Origem"]').type(dadosContrato.cidadeOrigem.textoBusca);
  cy.contains('li', dadosContrato.cidadeOrigem.nomeLista).click();

  cy.get('input[id=VL_Proposto]').type(dadosContrato.valorProposto);

  cy.get('#btnCalculaCorredorEntregaPrecosFixos').click();
  cy.get('button[title="Alocar"]').first().click();
  cy.get('#formAlocarFixo > .mt-2 > .btn').click({ force: true });

  cy.get('input[placeholder="Cliente/Fornecedor"]').type(dadosContrato.cliente.nomeBusca);
  cy.contains('li', dadosContrato.cliente.codigoLista).click();

  cy.selecionarOpcaoPorIndice('Negociador', dadosContrato.negociadorIndex);
  cy.selecionarOpcaoPorIndice('Região Negócio', dadosContrato.regiaoIndex);
  cy.get(':nth-child(10) > :nth-child(7) > .form-control').select(dadosContrato.tipoEntrega);

  cy.intercept('POST', '**/gravarContratoFixoLote').as('postContrato');
  cy.contains('button', 'Salvar').should('be.enabled').click();

  return cy.wait('@postContrato').then(({ response }) => {
    const { statusCode, body } = response;

    if (statusCode !== 200) {
      cy.salvarEvidencia('erro-api', {
        statusCode,
        body,
        mensagem: 'Erro ao salvar contrato via API.',
      });
      throw new Error('Erro ao salvar contrato (API)');
    }

    const numeroContrato = body?.Nr_Contrato || 'NÃO_IDENTIFICADO';

    const dadosGerados = {
      tipo: dadosContrato.tipoFrete,
      numero: numeroContrato,
      empresa: `${dadosContrato.empresa} - WSYS - SORRISO`,
      criadoEm: new Date().toISOString(),
      usuario: Cypress.env('usuario'),
    };

    cy.salvarEvidencia('sucesso', dadosGerados);
    cy.writeFile('cypress/logs/fluxo-cif-porto/contrato.json', dadosGerados);

    cy.contains('button', 'Novo', { timeout: 15000 }).should('be.visible');

    return cy.wrap(dadosGerados); // 🔁 mantém retorno pro fluxo encadeado
  });
}

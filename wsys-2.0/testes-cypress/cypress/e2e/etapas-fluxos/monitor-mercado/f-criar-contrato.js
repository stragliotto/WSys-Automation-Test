import '@commands/log-commands';

export function criarContratoViaMonitor({
  grupo,
  produto = '0000001 - SOJA',
  empresa = '0009 - WSYS - SORRISO'
}) {
  const usuario = Cypress.env('usuario') || 'user_desconhecido';
  const timestamp = Date.now();
  const grupoFinal = grupo || `Grupo ${usuario}`;

  cy.log('📄 Criando contrato via grupo monitorado...');
  cy.visit('/graos/monitormercado');

  cy.selecionarOpcao('Empresa', empresa);
  cy.selecionarOpcao('Produto', produto);
  cy.contains('button', 'Buscar').should('be.enabled').click();

  cy.get('a[role="tab"]').contains('Monitor').click();
  cy.get('table tbody tr', { timeout: 10000 }).should('have.length.greaterThan', 0);

  // Garante que clicou no grupo certo
  cy.contains('div', grupoFinal).click();

  // Captura a URL da nova aba
  let urlNovaAba = '';
  cy.window().then((win) => {
    cy.stub(win, 'open').callsFake((url) => {
      urlNovaAba = url;
    }).as('windowOpen');
  });

  cy.get('button[title="Novo Contrato"]')
    .first()
    .scrollIntoView()
    .click({ force: true })
    .then(() => {
      cy.visit(urlNovaAba);
    });

  cy.url().should('include', '/contrato');

  cy.preencherPorPlaceholder('Quantidade', '10000');
  cy.get('input[id=VL_Proposto]').type('12000');
  cy.get('#btnCalculaCorredorEntregaPrecosFixos').click();
  cy.get('button[title="Alocar"]').first().click();
  cy.get('#formAlocarFixo > .mt-2 > .btn').click({ force: true });

  cy.preencherAutocompleteMUI('Cliente/Fornecedor', 'Idecio Angelo Locatelli');
  cy.selecionarOpcaoPorIndice('Negociador', 0);
  cy.selecionarOpcaoPorIndice('Região Negócio', 0);
  cy.get('select.form-control').contains('option', 'RE').parent().select('RE');

  cy.intercept('POST', '**/gravarContratoFixoLote').as('postContrato');
  cy.contains('button', 'Salvar').should('be.enabled').click();

  cy.wait('@postContrato').then(({ response }) => {
    const { statusCode, body } = response;

    if (statusCode !== 200) {
      cy.screenshot(`logs/run-multi/${usuario}/erro-api-${timestamp}`);
      cy.salvarEvidencia('erro-api', {
        statusCode,
        body,
        mensagem: 'Erro ao salvar contrato via monitor de mercado'
      });
      throw new Error('Erro ao salvar contrato');
    }

    const numeroContrato = body?.Nr_Contrato || 'NÃO_IDENTIFICADO';
    cy.salvarEvidencia('sucesso', {
      origem: 'monitor-mercado',
      numero: numeroContrato,
      empresa,
      criadoEm: new Date().toISOString(),
      usuario
    });

    cy.log(`✅ Contrato criado: ${numeroContrato}`);
  });

  cy.get('body').then(($body) => {
    if ($body.find('div.MuiSnackbar-root').length > 0) {
      cy.screenshot(`logs/run-multi/${usuario}/toast-erro-${timestamp}`);
    }
  });

  cy.contains('button', 'Novo', { timeout: 15000 }).should('be.visible');
}

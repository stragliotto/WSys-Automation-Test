import dados from '@fixtures/pesagem/troca-fob-fl.json';
import '@commands/log-commands';

export function realizarPesagemFobFL() {
  cy.log('Realizando pesagem simples vinculada ao último contrato...');

  cy.intercept('GET', '/api/balanca/pesagem*').as('getPesagem');

  return cy.task('lerUltimoJsonDaPasta', 'cypress/logs/fluxo-troca-fob-fl').then((contrato) => {
    const numeroContrato = String(contrato.contrato);
    const empresa = contrato.empresa;
    const contratoEsperado = `Ctr ${numeroContrato} - IDECIO ANGELO LOCATELLI`;

    cy.log(`🔎 Contrato: ${numeroContrato} | Empresa: ${empresa}`);
    cy.visit('/balanca/pesagens');

    cy.contains('button', 'Troca de Nota').should('be.visible').click();

    cy.preencherSelectCustom({
      selector: '.css-1hwfws3',
      texto: dados.tipoMovimento,
    });

    cy.preencherPorPlaceholder('Peso Carga', dados.pesoCarga);
    cy.get('.MuiBottomNavigationAction-root').eq(0).should('be.visible').click({ force: true });

    cy.preencherPorPlaceholder('Placa Veículo', dados.placa);
    cy.selecionarOpcao('UF', dados.uf);
    cy.selecionarOpcao('Empresa', empresa);
    cy.selecionarOpcao('Produto', dados.produto);
    cy.selecionarSelectPorLabel('Transgênia', dados.transgenia);

    cy.preencherAutocompleteMUI2({
      selector: 'input[placeholder*="Transportadora"]',
      valorDigitado: dados.transportadora,
    });

    cy.preencherAutocompleteMUI(
      'Cliente/Fornecedor (Filtrar por Código, Nome ou CNPJ/CPF)',
      dados.cliente
    );

    cy.get('input[placeholder="Contrato"]')
      .clear()
      .type(contratoEsperado)
      .wait(500);

    cy.get('.MuiAutocomplete-popper li', { timeout: 10000 })
      .should('have.length.greaterThan', 0)
      .filter((i, el) => Cypress.$(el).text().includes(numeroContrato))
      .first()
      .click({ force: true });

    cy.get('input[placeholder="Contrato"]')
      .invoke('val')
      .should('include', numeroContrato);

    cy.wait(500);
    cy.get('i.fa-plus')
      .should('be.visible')
      .parents('button')
      .click({ force: true });

    cy.contains('button', 'Salvar').should('be.visible').click();

    return cy.wait('@getPesagem').then((intercept) => {
      const url = intercept.request?.url;
      cy.log(`🔍 URL interceptada: ${url}`);

      const match = url.match(/Tickets=(\d+),(\d+)/);
      expect(match, 'Extrair tickets da URL').to.not.be.null;

      const ticketEntrada = Number(match[1]);
      const ticketSaida = Number(match[2]);

      expect(ticketEntrada, 'Ticket de entrada').to.be.a('number');
      expect(ticketSaida, 'Ticket de saída').to.be.a('number');

      const dadosFinal = {
        ticketEntrada,
        ticketSaida,
        contrato: numeroContrato,
        empresa,
        placa: dados.placa,
        criadoEm: new Date().toISOString()
      };

      cy.salvarEvidencia('pesagem-fob-fl', dadosFinal);
      cy.writeFile('cypress/logs/fluxo-troca-fob-fl/tickets.json', dadosFinal);

      cy.log(`🎫 Tickets salvos | Entrada: ${ticketEntrada} | Saída: ${ticketSaida} | Contrato: ${numeroContrato}`);

      return cy.wrap(dadosFinal); // permite encadeamento no fluxo
    });
  });
}

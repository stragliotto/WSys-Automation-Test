import { taggedDescribe, taggedIt } from '@utils/tagged';
import dadosPesagem from '@fixtures/pesagem/cif-porto.json';
import '@commands/log-commands';
import '@commands/select-genericos';
import '@commands/click-genericos';
import '@commands/input-genericos';
import 'cypress-wait-until';

taggedDescribe('Pesagem', ['@regressivo'], () => {
  beforeEach(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
    cy.intercept('GET', '/api/balanca/pesagem*').as('getPesagem');
  });

  taggedIt('Realiza uma pesagem simples vinculada ao último contrato', ['@regressivo'], () => {
    cy.task('lerUltimoJsonDaPasta', 'cypress/logs/criar-contrato-cifporto').then((contrato) => {
      const numeroContrato = contrato.numero.toString();
      const empresa = contrato.empresa;

      cy.visit('/balanca/pesagens');
      cy.contains('button', 'Pesagem Simples').click();

      cy.preencherPorPlaceholder('Placa Veículo', dadosPesagem.placa);
      cy.preencherPorPlaceholder('Peso Bruto', dadosPesagem.pesoBruto);
      cy.preencherPorPlaceholder('Peso Tara', dadosPesagem.pesoTara);

      cy.selecionarOpcao('UF', dadosPesagem.uf);
      cy.selecionarOpcao('Empresa', empresa);
      cy.selecionarSelectPorLabel('Transgênia', dadosPesagem.transgenia);
      cy.selecionarOpcao('Tipo Pesagem', dadosPesagem.tipoPesagem);
      cy.selecionarOpcao('Movimento Pesagem', dadosPesagem.movimento);
      cy.selecionarOpcao('Produto', dadosPesagem.produto);
      cy.selecionarSelectPorLabel('Operação SImbólica', dadosPesagem.operacaoSimbolica);
      cy.selecionarOpcao('Cidade destino', dadosPesagem.cidadeDestino);
      cy.selecionarOpcaoPorIndice('Local E/D', dadosPesagem.localIndex);
      cy.preencherAutocompleteMUI(
        'Cliente/Fornecedor (Filtrar por Código, Nome ou CNPJ/CPF)',
        dadosPesagem.cliente
      );

      const contratoEsperado = `Ctr ${numeroContrato} - IDECIO ANGELO LOCATELLI`;

      cy.get('input[placeholder="Contrato"]')
        .clear()
        .type(contratoEsperado)
        .wait(500);

      cy.get('.MuiAutocomplete-popper li')
        .should('have.length', 1)
        .first()
        .click();

      cy.get('input[placeholder="Contrato"]')
        .invoke('val')
        .should('eq', contratoEsperado);

      cy.get('input[placeholder="Ps. Rateado"]')
        .clear()
        .type(dadosPesagem.rateio);

      cy.get('button i.fa-plus')
        .parents('button')
        .should('be.visible')
        .and('not.be.disabled')
        .click({ force: true });

      cy.contains('button', 'Salvar')
        .should('be.visible')
        .and('not.be.disabled')
        .click();

      cy.wait('@getPesagem').then(({ response, request }) => {
        expect(response.statusCode).to.eq(200);

        const match = request.url.match(/ID_Ticket=(\d+)/);
        const ticket = match?.[1];
        expect(ticket, 'Ticket gerado').to.exist;

        cy.salvarEvidencia('pesagem-simples', {
          contrato: numeroContrato,
          empresa,
          placa: dadosPesagem.placa,
          ticket,
          criadoEm: new Date().toISOString()
        });
      });
    });
  });
});

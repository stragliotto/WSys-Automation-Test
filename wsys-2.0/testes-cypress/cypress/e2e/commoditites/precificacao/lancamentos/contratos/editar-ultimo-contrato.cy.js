import { taggedDescribe, taggedIt } from '../../../../../support/utils/tagged';
import dados from '../../../../../fixtures/contratos/edita-ultimo-ctr.json';

describe('Contratos', () => {
  beforeEach(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
  });

  taggedIt('Edição clifor último contrato lançado (clifor cadastrado - Wsys Sorriso)', ['@critico'], () => {
    cy.visit('/graos/contratos');

    cy.contains('button', 'Buscar').click();
    cy.wait(4000);

    cy.clickActionByTitle('Editar');

    cy.preencherAutocomplete({
      selector: 'input[placeholder="Cliente/Fornecedor"]',
      valorDigitado: dados.cliforSelecionado.busca,
    });

    cy.contains('button', 'Salvar').click();
    cy.contains('button', 'Novo').should('be.visible');

    cy.get('td.MuiTableCell-root.MuiTableCell-body')
      .contains(dados.cliforSelecionado.valorEsperado);
  });

  taggedIt('Edição clifor último contrato lançado (clifor TBI - sem seleção)', ['@critico'], () => {
    cy.visit('/graos/contratos');

    cy.contains('button', 'Buscar').click();
    cy.wait(4000);

    cy.clickActionByTitle('Editar');

    cy.preencherAutocompleteSemSelecionar({
      selector: 'input[placeholder="Cliente/Fornecedor"]',
      valorDigitado: dados.cliforDigitado.texto,
    });

    cy.contains('button', 'Salvar').click();
    cy.contains('button', 'Novo').should('be.visible');

    cy.get('td.MuiTableCell-root.MuiTableCell-body')
      .contains(dados.cliforDigitado.valorEsperado);
  });
});

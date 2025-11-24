//Criei as funções abaixo para edição do campo Cliente/Fornecedor na tela contratos
// A primeira, logo aqui abaixo, pode servir para outros campos de mesma natureza. Ela digita um valor e pega o primeiro que aparecer
//  A segunda logo abaixo dessa abaixo, acredito que servirá apenas pro campo Cliente/Fornecedor, com o intuito de simular a edição do campo para um clifor TBI

Cypress.Commands.add('preencherAutocomplete', ({ selector, valorDigitado, index = 0 }) => {
  cy.get(selector).eq(index).then(($input) => {
    const inputWrapper = $input.closest('.MuiAutocomplete-root');

    // Simula hover para mostrar o botão "X"
    cy.wrap(inputWrapper).trigger('mouseover');

    // Limpa se houver botão de limpar visível
    cy.wrap(inputWrapper)
      .find('.MuiSvgIcon-root.MuiSvgIcon-fontSizeSmall')
      .then(($icon) => {
        if ($icon.is(':visible')) {
          cy.wrap($icon).click({ force: true });
        }
      });

    // Digita o valor no input
    cy.wrap($input).clear().type(valorDigitado);

    // Espera a lista abrir e clica na primeira sugestão
    cy.get('ul[role="listbox"] li')
      .should('have.length.greaterThan', 0) // garante que apareceu algo
      .first()
      .click({ force: true });
  });
});


// Funcao para o clifor TBI

Cypress.Commands.add('preencherAutocompleteSemSelecionar', ({ selector, valorDigitado, index = 0 }) => {
  cy.get(selector).eq(index).then(($input) => {
    const inputWrapper = $input.closest('.MuiAutocomplete-root');

    // Simula hover para mostrar o botão "X"
    cy.wrap(inputWrapper).trigger('mouseover');

    // Limpa se houver botão de limpar visível
    cy.wrap(inputWrapper)
      .find('.MuiSvgIcon-root.MuiSvgIcon-fontSizeSmall')
      .then(($icon) => {
        if ($icon.is(':visible')) {
          cy.wrap($icon).click({ force: true });
        }
      });

    // Digita o valor no input — sem selecionar nada da lista
    cy.wrap($input).clear().type(valorDigitado);
  });
});


Cypress.Commands.add('preencherAutocompleteMUI2', ({ selector, valorDigitado, index = 0 }) => {
  cy.get(selector, { timeout: 10000 })
    .should('exist')
    .eq(index)
    .then(($input) => {
      const inputWrapper = $input.closest('.MuiAutocomplete-root') ?? $input.parent();

      cy.wrap(inputWrapper).trigger('mouseover');

      cy.wrap(inputWrapper)
        .find('.MuiSvgIcon-root.MuiSvgIcon-fontSizeSmall')
        .then(($icon) => {
          if ($icon.is(':visible')) {
            cy.wrap($icon).click({ force: true });
          }
        });

      cy.wrap($input)
        .focus()
        .clear({ force: true })
        .type(valorDigitado, { delay: 100 });

      cy.get('ul[role="listbox"] li', { timeout: 10000 })
        .should('have.length.greaterThan', 0)
        .first()
        .click({ force: true });
    });
});

Cypress.Commands.add('preencherSelectComBuscaReactSelect', (label, textoBusca) => {
  // Clica no campo baseado na label
  cy.contains('label', label)
    .should('be.visible')
    .parents('.col-lg-6')
    .first()
    .find('.select__control')
    .click({ force: true });

  // Digita no input focado (mesmo que esteja sobreposto visualmente)
  cy.focused()
    .should('have.attr', 'type', 'text')
    .type(textoBusca, { delay: 100, force: true }); // 👈 força digitação

  // Seleciona a opção da lista
  cy.get('.select__menu')
    .should('be.visible')
    .find('.select__option')
    .contains(textoBusca)
    .click({ force: true });
});





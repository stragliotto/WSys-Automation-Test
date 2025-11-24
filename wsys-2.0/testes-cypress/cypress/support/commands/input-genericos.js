// Comando para preencher campos de input com base no placeholder

Cypress.Commands.add('preencherPorPlaceholder2', (placeholder, valor, index = 0) => {
  if (typeof placeholder !== 'string') {
    throw new Error(`❌ Placeholder inválido: ${JSON.stringify(placeholder)}`);
  }

  const placeholderStr = String(placeholder);
  const valorStr = String(valor);

  cy.get(`input[placeholder="${placeholderStr}"]`, { timeout: 10000 })
    .should('have.length.greaterThan', index) // Garante que o index existe
    .eq(index)
    .should('be.visible')
    .focus()
    .clear({ force: true })
    .type('{selectall}{backspace}', { delay: 0 }) // Limpa com segurança
    .type(valorStr, { delay: 10 })
    .blur(); // Dispara onBlur/onChange
});


Cypress.Commands.add('preencherAutocompleteMUI', (placeholder, textoBusca) => {
  cy.get(`input[placeholder="${placeholder}"]`)
    .should('be.visible')
    .clear()
    .type(textoBusca, { delay: 50 });

  // Aguarda a lista de sugestões aparecer
  cy.get('ul.MuiAutocomplete-listbox', { timeout: 10000 })
    .should('be.visible')
    .find('li')
    .first()
    .click({ force: true });
});

Cypress.Commands.add('preencherPorPlaceholder', (placeholder, valor) => {
  if (typeof placeholder !== 'string') {
    throw new Error(`❌ placeholder inválido: ${JSON.stringify(placeholder)}`);
  }

  const valorStr = String(valor);

  cy.get(`input[placeholder="${placeholder}"]`)
    .first()
    .should('be.visible')
    .focus()
    .type('{selectall}{backspace}', { delay: 0 })
    .type(valorStr, { delay: 30 })
    .blur();
});

Cypress.Commands.add('preencherSelectCustom', ({ selector, texto }) => {
  cy.get(selector)
    .should('be.visible')
    .click({ force: true }); // abre o dropdown

  // Digita no input invisível (input[type="text"] dentro do react-select)
  cy.get(`${selector} input[type="text"]`)
    .should('exist')
    .type(texto, { delay: 100 });

  // Aguarda a opção aparecer e clica na primeira
  cy.get('.css-26l3qy-menu, .select__menu') // menu do react-select (varia o nome da classe)
    .find('div')
    .contains(texto)
    .click({ force: true });
});

Cypress.Commands.add('preencherInputDateComEventoReal', (id, valor) => {
  cy.get(`#${id}`, { timeout: 10000 }).then(($input) => {
    const nativeInput = $input[0];

    nativeInput.value = valor;

    nativeInput.dispatchEvent(new Event('input', { bubbles: true }));
    nativeInput.dispatchEvent(new Event('change', { bubbles: true }));

    // Confirma visualmente que ficou preenchido
    cy.wrap($input).should('have.value', valor);
  });
});




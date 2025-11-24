// Arquivo com comandos Cypress para lidar com selects variados do Wsys
// Devido à inconsistência dos componentes de frontend, cada tipo de select tem uma tratativa diferente.

Cypress.Commands.add('selecionarOpcao', (placeholder, textoOpcao) => {
  cy.contains('.css-1wa3eu0-placeholder', placeholder, { timeout: 10000 })
    .should('be.visible')
    .scrollIntoView()
    .click({ force: true });

  cy.waitUntil(() =>
    cy.get('body').then($body => {
      const menu = $body.find('.select__menu');
      return menu.length > 0 && Cypress.dom.isVisible(menu[0]);
    }),
    {
      timeout: 15000,
      interval: 300,
      errorMsg: 'O menu do react-select não apareceu a tempo',
    }
  );

  cy.get('.select__option')
    .should('have.length.greaterThan', 0)
    .then($options => {
      const match = [...$options].find(opt => {
        const texto = opt.innerText.trim();
        return textoOpcao instanceof RegExp
          ? textoOpcao.test(texto)
          : texto === textoOpcao;
      });

      if (match) {
        cy.wrap(match).click({ force: true });
      } else {
        throw new Error(`Opção "${textoOpcao}" não encontrada no select "${placeholder}"`);
      }
    });
});

Cypress.Commands.overwrite('selecionarOpcao', (origFn, placeholder, textoOpcao) => {
  // tenta achar placeholder normalmente
  cy.get('body').then($body => {
    const $placeholder = $body.find(`.css-1wa3eu0-placeholder:contains("${placeholder}")`);

    // --- CASO 1: Placeholder encontrado (fluxo normal) ---
    if ($placeholder.length > 0) {
      cy.contains('.css-1wa3eu0-placeholder', placeholder, { timeout: 10000 })
        .should('be.visible')
        .scrollIntoView()
        .click({ force: true });
    } else {
      // --- CASO 2: Placeholder sumiu (valor já preenchido ou abreviação) ---
      // tenta clicar pelo label (ex: Finalidade) ou control visível
      cy.log(`⚠️ Placeholder "${placeholder}" não encontrado — fallback para label/control`);
      cy.contains('label, .MuiFormLabel-root, .form-label', new RegExp(placeholder, 'i'), { timeout: 10000 })
        .scrollIntoView()
        .should('be.visible')
        .then($label => {
          const $container = $label.closest('.MuiFormControl-root, .field, div');
          cy.wrap($container)
            .find('[class$="-control"]', { timeout: 10000 })
            .should('be.visible')
            .click({ force: true });
        });
    }
  });

  // espera o menu do react-select aparecer
  cy.waitUntil(() =>
    cy.get('body').then($body => {
      const menu = $body.find('.select__menu,[class$="-menu"]');
      return menu.length > 0 && Cypress.dom.isVisible(menu[0]);
    }),
    {
      timeout: 15000,
      interval: 300,
      errorMsg: `O menu do react-select de "${placeholder}" não apareceu a tempo`,
    }
  );

  // busca e clica na opção, aceitando string exata ou regex
  cy.get('.select__option,[class$="-option"]', { timeout: 10000 })
    .should('have.length.greaterThan', 0)
    .then($options => {
      const match = [...$options].find(opt => {
        const texto = opt.innerText.trim();
        return textoOpcao instanceof RegExp
          ? textoOpcao.test(texto)
          : texto === textoOpcao;
      });

      if (match) {
        cy.wrap(match).scrollIntoView().click({ force: true });
      } else {
        throw new Error(`Opção "${textoOpcao}" não encontrada no select "${placeholder}"`);
      }
    });
});


Cypress.Commands.add('selecionarOpcaoPorIndice', (nomeCampo, indice) => {
  cy.contains('.css-1wa3eu0-placeholder', nomeCampo)
    .parents('[class*="-control"]')
    .first()
    .click({ force: true });

  cy.get(`[id^="react-select-"][id$="-option-${indice}"]`, { timeout: 10000 })
    .should('be.visible')
    .click({ force: true });
});

Cypress.Commands.add('selecionarSelectPadrao', (nameAttr, valor) => {
  cy.get(`select[name="${nameAttr}"]`).should('be.visible').select(valor);
});

Cypress.Commands.add('selecionarSelectPorLabel', (labelText, valor) => {
  cy.contains('label', labelText)
    .parents('div')
    .first()
    .find('select')
    .should('be.visible')
    .select(valor);
});

Cypress.Commands.add('selecionarInputComAutocomplete', (placeholder, textoOpcao) => {
  cy.get(`input[placeholder="${placeholder}"]`)
    .should('be.visible')
    .clear()
    .type(textoOpcao, { delay: 100 });

  cy.get('body')
    .find('.MuiAutocomplete-option, [role="option"]')
    .contains(textoOpcao)
    .should('be.visible')
    .click({ force: true });
});

Cypress.Commands.add('selecionarCampoComTabelaDeSugestoes', (labelText, valorExato) => {
  cy.contains('label', labelText)
    .parents('div')
    .find('input')
    .should('be.visible')
    .clear()
    .type(valorExato, { delay: 100 });

  cy.get('table')
    .should('be.visible')
    .within(() => {
      cy.contains('tr', valorExato)
        .should('be.visible')
        .click({ force: true });
    });
});

Cypress.Commands.add('selecionarPrimeiraOpcaoSelectCustomPorLabel', (labelTexto) => {
  cy.contains('label', labelTexto)
    .should('be.visible')
    .then($label => {
      let $container = $label.parents('.col-lg-6');
      if ($container.length === 0) {
        $container = $label.closest('div');
      }

      cy.wrap($container)
        .find('.select_modal__control')
        .should('exist')
        .then($control => {
          const textoAtual = $control.text().trim();
          const ehPlaceholder = ['Selecione', 'Selecione...', ''].some(p => textoAtual === p);

          if (!ehPlaceholder) {
            Cypress.log({
              name: 'selectCustom',
              message: `Campo "${labelTexto}" já preenchido com "${textoAtual}", não será modificado.`,
            });
            return;
          }

          cy.wrap($control).click({ force: true });

          cy.get('body').then($body => {
            if ($body.find('.select_modal__menu').length > 0) {
              cy.get('.select_modal__menu')
                .should('be.visible')
                .find('.select_modal__option')
                .first()
                .click({ force: true });
            } else {
              Cypress.log({
                name: 'selectCustom',
                message: `Campo "${labelTexto}" não abriu o dropdown. Ignorando e seguindo.`,
              });
            }
          });
        });
    });
});

Cypress.Commands.add('selecionarCheckboxDoGrid', (indice = 0) => {
  cy.get('tbody')
    .find('tr')
    .eq(indice)
    .find('td input[type="checkbox"]')
    .should('exist')
    .check({ force: true });
});

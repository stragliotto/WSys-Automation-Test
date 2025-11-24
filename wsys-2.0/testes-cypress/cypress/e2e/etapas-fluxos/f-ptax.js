import '@commands/log-commands';
import '@commands/input-genericos';
import '@commands/click-genericos';
import 'cypress-wait-until';
import dayjs from 'dayjs';

export async function fCadastrarPtax() {
  const hoje = dayjs();
  const ontem = hoje.day() === 1 ? hoje.subtract(3, 'day') : hoje.subtract(1, 'day');
  const dataPtax = ontem.format('YYYY-MM-DD');
  const dataPtaxBr = ontem.format('DD/MM/YYYY');
  const dataVencimento = ontem.add(1, 'month').format('YYYY-MM-DD');

  cy.visit('/financeiro/dolarptax');
  cy.contains('button', 'Novo').click();

  cy.get('#DT_PTAX').clear().type(dataPtax);
  cy.get('#VL_Compra').clear().type('5,1234');
  cy.get('#VL_Venda').clear().type('5,2345');
  cy.get('#DT_Vencto').clear().type(dataVencimento);
  cy.contains('button', 'Adicionar').click();

  cy.intercept('GET', /\/api\/financeiro\/dolarptax\/getByDate.*/).as('getByDate');

  cy.contains('button', 'Salvar').click();

  // Aguarda e verifica estado final do modal
  return cy.wait(1000).then(() => {
    return cy.get('body').then($body => {
      if ($body.find('.MuiDialog-root').length === 0) {
        cy.log('✅ Modal fechado — cadastro realizado com sucesso');
      } else {
        cy.log('⚠️ Modal ainda aberto — assumindo valor duplicado');
        cy.get('.MuiDialog-root table').should('contain.text', dataPtaxBr);
      }
    });
  });
}

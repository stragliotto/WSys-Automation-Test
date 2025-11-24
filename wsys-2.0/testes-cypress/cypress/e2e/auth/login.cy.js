import { taggedDescribe , taggedIt } from '@utils/tagged';
 // Import de função que filtra os testes por tag
describe('login', () => {
  beforeEach(() => {
    /*cy.on('uncaught:exception', (err, runnable) => {
      // Retorna false para evitar que o Cypress falhe o teste por erros não tratados
      return false
    })*/
  })

  taggedIt('should login with valid credentials', ['@smoke'], () => {
    cy.visit('/auth/login')
    cy.get('input[name="Login"]').type('rafa')
    cy.get('input[name="Senha"]').type('Rafarafa1@')
    cy.get('button[type="submit"]').click()
    cy.wait(2000)
    cy.url().should('include', '/dashboard')
  })
})
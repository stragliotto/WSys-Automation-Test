const { obterUltimoJson } = require('../../utils/json-utils');

Cypress.Commands.add('carregarUltimoContrato', () => {
  return obterUltimoJson('cypress/logs/criar-contrato-cifporto');
});

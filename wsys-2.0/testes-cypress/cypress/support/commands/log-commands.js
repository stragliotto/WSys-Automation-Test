Cypress.Commands.add('salvarEvidencia', (tipo, dados) => {
  const specName = Cypress.spec.name.replace('.cy.js', '');
  const dirLog = `cypress/logs/${specName}`;

  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;

  const nomeBase = `${tipo}_${timestamp}`;
  const caminhoJson = `${dirLog}/${nomeBase}.json`;

  cy.task('criarDiretorioSeNaoExistir', dirLog);
  cy.writeFile(caminhoJson, dados);

  // A screenshot vai pra pasta padrão do Cypress
  cy.screenshot(`${specName}/${nomeBase}`, { capture: 'viewport' });
});

Cypress.Commands.add('esperarCampoPreenchido', (selector, timeout = 5000) => {
  cy.waitUntil(() =>
    cy.get(selector).then($el => $el.val().trim() !== ''),
    {
      errorMsg: `Campo ${selector} ainda está vazio.`,
      timeout,
      interval: 200
    }
  );
});

Cypress.Commands.add('validarArquivoBaixado', ({ tipo, prefixo }) => {
  const extensao = tipo === 'pdf' ? '.pdf' : '.xlsx';
  const taskValidadora = tipo === 'pdf' ? 'validarPdf' : 'validarExcel';

  // Aguarda tempo mínimo pro download acontecer
  cy.wait(2000);

  cy.task('getUltimoArquivo', {
    pasta: 'cypress/downloads',
    prefixo,
    extensao
  }).then((caminho) => {
    expect(caminho, `Arquivo ${tipo.toUpperCase()} não foi encontrado no disco`).to.be.a('string').and.not.null;

    cy.task(taskValidadora, { caminho }).then((valido) => {
      expect(valido, `Arquivo ${tipo.toUpperCase()} foi gerado mas está corrompido ou ilegível`).to.be.true;
    });
  });
});

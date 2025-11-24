import '@commands/select-genericos';

const cidadePadrao = '5107925 - SORRISO - MT';

function verificarOuCriarGrupoPreco(nomeGrupo) {
  cy.log(`🔍 Verificando se grupo "${nomeGrupo}" já existe`);

  cy.get('#ID_GrupoPreco')
    .should('be.visible')
    .then($select => {
      const opcoes = [...$select[0].options];
      const encontrada = opcoes.find(op => op.text.includes(nomeGrupo));

      if (encontrada) {
        const valor = encontrada.value;
        cy.log(`✅ Grupo já existe. Selecionando value="${valor}"`);
        cy.get('#ID_GrupoPreco').select(valor);
      } else {
        cy.log('➕ Grupo não encontrado. Criando via campo Descrição...');
        cy.get('input[placeholder="Descrição"]')
          .should('be.visible')
          .clear({ force: true })
          .type(nomeGrupo, { delay: 50 });
      }
    });
}

export function cadastrarGrupoMonitorado({
  grupo,
  cidade = cidadePadrao,
  componentes = [
    'SOJA - BRL - FIXO',
    'SOJA - USD - FIXO',
    'VENDA SOJA - BRL - FIXO',
  ]
}) {
  const usuario = Cypress.env('usuario') || 'user_desconhecido';
  const grupoFinal = grupo || `Grupo ${usuario}`;
  const componente = componentes[0]; // sempre pega o primeiro

  cy.log(`🧪 Cadastrando monitor para componente: ${componente}`);
  cy.log(`👤 Usuário: ${usuario} | Grupo: ${grupoFinal}`);

  cy.preencherSelectComBuscaReactSelect('Cidade Origem', cidade);
  cy.preencherSelectComBuscaReactSelect('Componente Mercado', componente);

  verificarOuCriarGrupoPreco(grupoFinal);

  cy.contains('button', 'Salvar').should('be.enabled').click();

  cy.log(`✅ Cadastro finalizado para: ${componente}`);
}

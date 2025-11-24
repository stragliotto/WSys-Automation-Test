import '../../../../../support/commands/select-genericos';

const grupoPreco = 'Grupo automatizado 1';
const cidade = '5107925 - SORRISO - MT';
const produto = '0000001 - SOJA';
const empresa = '0009 - WSYS - SORRISO';

const componentesMercado = [
  'SOJA - BRL - FIXO',
  'SOJA - USD - FIXO',
  'VENDA SOJA - BRL - FIXO',
];

// Verifica se grupo já existe na lista <select> nativa, senão cria via campo "Descrição"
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

describe('Monitor de Mercado - Cadastro de Grupo de Monitoramento', () => {
  beforeEach(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
    cy.visit('/graos/monitormercado');

    cy.selecionarOpcao('Empresa', empresa);
    cy.selecionarOpcao('Produto', produto);

    cy.contains('button', 'Buscar').should('be.enabled').click();
    cy.get('table').should('exist');

    cy.selecionarCheckboxDoGrid(0);
    cy.contains('button', 'Monitorar').should('be.enabled').click();
  });

  componentesMercado.forEach((componente) => {
    it(`Cadastra monitor para componente: ${componente}`, () => {
      cy.log(`🧪 Iniciando cadastro para componente: ${componente}`);

      cy.preencherSelectComBuscaReactSelect('Cidade Origem', cidade);
      cy.preencherSelectComBuscaReactSelect('Componente Mercado', componente);

      verificarOuCriarGrupoPreco(grupoPreco);

      cy.contains('button', 'Salvar').should('be.enabled').click();

      cy.log(`✅ Cadastro finalizado para: ${componente}`);
    });
  });
});



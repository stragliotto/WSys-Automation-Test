import { taggedDescribe, taggedIt } from '@utils/tagged';            // ou caminho relativo: '../../support/utils/tagged'
import { obterPeriodoEntrega } from '@utils/date-utils';
import '@commands/log-commands';

/** defaults para debug na UI */
const DEFAULT_DATASET_DIR = 'contratos/compra/fob';
const DEFAULT_CENARIOS = 'datasets/brl-fixo-futuro-2526';

function isInteractive() {
  try { return !!Cypress.config('isInteractive'); } catch { return false; }
}

/** lê ENV com fallback em modo UI */
function readEnvWithFallback() {
  let datasetDir = Cypress.env('DATASET_DIR');
  let cenariosRaw = Cypress.env('CENARIOS');

  if (isInteractive()) {
    if (!datasetDir) datasetDir = DEFAULT_DATASET_DIR;
    if (!cenariosRaw) cenariosRaw = DEFAULT_CENARIOS;
  }

  const cenarios = String(cenariosRaw || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  return { datasetDir, cenarios };
}

/** merge determinístico: base ← dataset */
function carregarMergeBase(caminhoBase, caminhoDatasetSemExt) {
  const caminhoDataset = `${caminhoDatasetSemExt}.json`;
  return cy.fixture(caminhoBase).then((base) =>
    cy.fixture(caminhoDataset).then((ds) => Cypress._.merge({}, base, ds))
  );
}

/** validador mínimo para FOB */
function validarFOB(dados) {
  const obrig = [
    'tipoFrete','produto','safra','moeda','tipoContrato',
    'empresa','quantidade','valorProposto',
    'cliente.nomeBusca','cliente.codigoLista',
    'cidadeOrigem.textoBusca','cidadeOrigem.nomeLista'
  ];
  const faltando = obrig.filter(p => Cypress._.get(dados, p) == null);
  if (faltando.length) throw new Error(`Dataset FOB inválido. Faltam: ${faltando.join(', ')}`);
}

const { datasetDir: DATASET_DIR, cenarios: CENARIOS } = readEnvWithFallback();

taggedDescribe('Contratos (universal data-driven)', ['@critico', '@regressivo'], () => {

  // se ainda faltar config, cria UM teste didático em vez de “No tests found”
  if (!DATASET_DIR || !CENARIOS.length) {
    it('Diagnóstico de configuração (faltando ENV)', () => {
      cy.log('isInteractive:', String(isInteractive()));
      cy.log('DATASET_DIR:', String(DATASET_DIR));
      cy.log('CENARIOS:', JSON.stringify(CENARIOS));
      throw new Error(
        'ENV ausente. Rode com:\n' +
        'npx cypress open --env DATASET_DIR="contratos/compra/fob",CENARIOS="datasets/brl-fixo-futuro-2526"'
      );
    });
    return; // evita registrar testes vazios
  }

  beforeEach(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
  });

  CENARIOS.forEach((cenarioRel) => {
    const caminhoBase = `${DATASET_DIR}/base`;
    const caminhoDatasetSemExt = `${DATASET_DIR}/${cenarioRel}`;

    taggedIt(`Lançar contrato — ${caminhoDatasetSemExt}`, ['@critico'], () => {
      carregarMergeBase(caminhoBase, caminhoDatasetSemExt).then((dados) => {
        if (DATASET_DIR.includes('/fob')) validarFOB(dados);

        cy.visit('/graos/contratos');
        cy.contains('button', 'Novo').should('be.visible').click();

        const tipoMovimento = dados.tipoMovimento || 'E';
        const tipoFrete    = dados.tipoFrete    || 'FOB';
        const tipoEntrega  = dados.tipoEntrega  || 'RE';
        const finalidade   = dados.finalidade   || 'Exportação';

        cy.selecionarSelectPadrao('TP_Movimento', tipoMovimento);
        cy.selecionarOpcao('Produto', new RegExp(`^${dados.produto}$`));
        cy.selecionarOpcao('Finalidade', finalidade);
        cy.selecionarOpcao('Tipo Contrato', dados.tipoContrato);
        cy.selecionarOpcao('Moeda', dados.moeda);
        cy.selecionarOpcao('Empresa', new RegExp(dados.empresa));
        cy.selecionarOpcao('Safra', new RegExp(dados.safra));

        const { dataInicio, dataFinal } = obterPeriodoEntrega();
        cy.get('input[name="DT_InicioEntrega"]').type(dataInicio);
        cy.get('input[name="DT_FinalEntrega"]').type(dataFinal);

        cy.get('#QTD_Contrato').clear().type(String(dados.quantidade));
        cy.selecionarSelectPadrao('TP_Frete', tipoFrete);

        cy.get('input[placeholder="Cidade Origem"]').type(dados.cidadeOrigem.textoBusca);
        cy.contains('li', dados.cidadeOrigem.nomeLista).click();

        cy.get('#VL_Proposto').type(String(dados.valorProposto));
        cy.get('#btnCalculaCorredorEntregaPrecosFixos').click();
        cy.get('button[title="Alocar"]').first().click();
        cy.get('#formAlocarFixo > .mt-2 > .btn').click({ force: true });

        cy.get('input[placeholder="Cliente/Fornecedor"]').type(dados.cliente.nomeBusca);
        cy.contains('li', dados.cliente.codigoLista).click();

        cy.selecionarOpcaoPorIndice('Negociador', dados.negociadorIndex ?? 0);
        cy.selecionarOpcaoPorIndice('Região Negócio', dados.regiaoIndex ?? 0);

        // TODO: trocar por seletor estável (label/name/data-testid)
        cy.get(':nth-child(10) > :nth-child(7) > .form-control').select(tipoEntrega);

        cy.intercept('POST', '**/gravarContratoFixoLote').as('postContrato');
        cy.contains('button', 'Salvar').should('be.enabled').click();

        cy.wait('@postContrato').then(({ response }) => {
          const { statusCode, body } = response;
          if (statusCode !== 200) {
            cy.salvarEvidencia('erro-api', { statusCode, body, mensagem: 'Erro ao salvar contrato via API.' });
            throw new Error(`Erro ao salvar contrato (API) — HTTP ${statusCode}`);
          }
          const numeroContrato = body?.Nr_Contrato || 'NÃO_IDENTIFICADO';
          cy.salvarEvidencia('sucesso', {
            tipo: tipoFrete,
            numero: numeroContrato,
            empresa: dados.empresa,
            criadoEm: new Date().toISOString(),
            usuario: Cypress.env('usuario')
          });
        });

        cy.contains('button', 'Novo', { timeout: 15000 }).should('be.visible');
      });
    });
  });
});
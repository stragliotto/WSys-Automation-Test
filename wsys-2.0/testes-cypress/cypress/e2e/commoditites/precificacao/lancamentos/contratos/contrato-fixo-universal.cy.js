import { obterPeriodoEntrega } from '@utils/date-utils';
import '@commands/log-commands';

// --------- Utils locais (sem dependências) ---------
function isInteractive() {
  try { return !!Cypress.config('isInteractive'); } catch { return false; }
}

/** Defaults só para debug na UI; em CI use --env */
const DEFAULTS = {
  DATASET_DIR: 'contratos/compra/fob',
  CENARIOS: 'datasets/brl-fixo-futuro-2425'
};

function readEnvWithFallback() {
  let datasetDir = Cypress.env('DATASET_DIR');
  let cenariosRaw = Cypress.env('CENARIOS');

  if (isInteractive()) {
    if (!datasetDir) datasetDir = DEFAULTS.DATASET_DIR;
    if (!cenariosRaw) cenariosRaw = DEFAULTS.CENARIOS;
  }

  const cenarios = String(cenariosRaw || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  return { datasetDir, cenarios };
}

/** Merge determinístico: base ← dataset */
function carregarMergeBase(caminhoBase, caminhoDatasetSemExt) {
  const caminhoDataset = `${caminhoDatasetSemExt}.json`;
  return cy.fixture(caminhoBase).then((base) =>
    cy.fixture(caminhoDataset).then((ds) => Cypress._.merge({}, base, ds))
  );
}

/** Validador mínimo para FOB (o que sua spec realmente usa) */
function validarFOB(dados) {
  const obrig = [
    'tipoFrete', // vem da base
    'produto','safra','moeda','tipoContrato',
    'empresa','quantidade','valorProposto',
    'cliente.nomeBusca','cliente.codigoLista',
    'cidadeOrigem.textoBusca','cidadeOrigem.nomeLista'
  ];
  const faltando = obrig.filter(p => Cypress._.get(dados, p) == null);
  if (faltando.length) throw new Error(`Dataset FOB inválido. Faltam: ${faltando.join(', ')}`);
}

// --------- Leitura de ENV (com fallback para UI) ---------
const { datasetDir: DATASET_DIR, cenarios: CENARIOS } = readEnvWithFallback();

describe('Contratos (universal data-driven, sem tagged)', () => {

  // Se faltar ENV, registra um teste de diagnóstico (evita "No tests found")
  if (!DATASET_DIR || !CENARIOS.length) {
    it('Diagnóstico de configuração — informe DATASET_DIR e CENARIOS', () => {
      cy.log('isInteractive:', String(isInteractive()));
      cy.log('DATASET_DIR:', String(DATASET_DIR));
      cy.log('CENARIOS:', JSON.stringify(CENARIOS));
      throw new Error(
        'ENV ausente. Rode com:\n' +
        'npx cypress open --env DATASET_DIR="contratos/compra/fob",CENARIOS="datasets/brl-fixo-futuro-2526"'
      );
    });
    return; // não registra testes vazios
  }

  beforeEach(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
  });

  // Cria 1 teste por cenário (sem helpers de tag)
  CENARIOS.forEach((cenarioRel) => {
    // ======= INÍCIO DO TRATAMENTO SOLICITADO =======
    const caminhoDatasetSemExt = `${DATASET_DIR}/${cenarioRel}`;

    let caminhoBase;
    // Se DATASET_DIR já aponta para uma subpasta específica (ex.: .../fob/viterra)
    if (DATASET_DIR.split('/').length >= 4) {
      caminhoBase = `${DATASET_DIR}/base`;
    }
    // Se DATASET_DIR é o frete (ex.: .../fob) e o cenário contém subpasta (ex.: viterra/arquivo)
    else if (cenarioRel.includes('/')) {
      const subpasta = cenarioRel.split('/')[0];
      caminhoBase = `${DATASET_DIR}/${subpasta}/base`;
    }
    // Caso geral: base global do frete
    else {
      caminhoBase = `${DATASET_DIR}/base`;
    }
    // ======= FIM DO TRATAMENTO SOLICITADO =======

    it(`Lançar contrato — ${caminhoDatasetSemExt}`, () => {

      // 1) Merge base + dataset
      carregarMergeBase(caminhoBase, caminhoDatasetSemExt).then((dados) => {
        // 2) Validação mínima por frete
        if (DATASET_DIR.includes('/fob')) validarFOB(dados);
        // (futuro) if (DATASET_DIR.includes('/cif-porto')) validarCIFPorto(dados);

        // 3) Fluxo (compatível com sua spec)
        cy.visit('/graos/contratos');
        cy.contains('button', 'Novo').should('be.visible').click();

        const tipoMovimento = dados.tipoMovimento || 'E';
        const tipoFrete    = dados.tipoFrete    || 'FOB';
        const comRE  = dados.comRE || 'RE';
        const finalidade   = dados.finalidade   || 'Exportação';

        cy.selecionarSelectPadrao('TP_Movimento', tipoMovimento);
        cy.selecionarOpcao('Produto', new RegExp(`^${dados.produto}$`));
        cy.selecionarOpcao('Finalidade', dados.finalidade);
        cy.selecionarOpcao('Tipo Contrato', dados.tipoContrato);
        cy.selecionarOpcao('Moeda', dados.moeda);
        cy.selecionarOpcao('Componente Mercado', dados.componenteMercado);
        cy.selecionarOpcao('Empresa', new RegExp(dados.empresa));
        cy.selecionarOpcao('Safra', new RegExp(dados.safra));

        const { dataInicio, dataFinal } = obterPeriodoEntrega();
        cy.get('input[name="DT_InicioEntrega"]').type(dataInicio);
        cy.get('input[name="DT_FinalEntrega"]').type(dataFinal);

        cy.get('#QTD_Contrato').clear().type(String(dados.quantidade));
        cy.selecionarSelectPadrao('TP_Frete', tipoFrete);

        // Origem (autocomplete)
        cy.get('input[placeholder="Cidade Origem"]').type(dados.cidadeOrigem.textoBusca);
        cy.contains('li', dados.cidadeOrigem.nomeLista).click();

        // Preço / Alocação
        cy.get('#VL_Proposto').type(String(dados.valorProposto));
        cy.get('#btnCalculaCorredorEntregaPrecosFixos').click();
        cy.get('button[title="Alocar"]').first().click();
        cy.get('#formAlocarFixo > .mt-2 > .btn').click({ force: true });

        // Cliente (autocomplete)
        cy.get('input[placeholder="Cliente/Fornecedor"]').type(dados.cliente.nomeBusca);
        cy.contains('li', dados.cliente.codigoLista).click();

        // Negócio
        cy.selecionarOpcaoPorIndice('Negociador', dados.negociadorIndex ?? 0);
        cy.selecionarOpcaoPorIndice('Região Negócio', dados.regiaoIndex ?? 0);

        // Seleciona o campo RE e aplica o value da fixture
        cy.contains('label', /^RE$/i, { timeout: 10000 })
          .should('be.visible')
          .then($label => {
            const forId = $label.attr('for');
            const $target = forId
              ? cy.get(`#${CSS.escape(forId)}`, { timeout: 10000 })
              : cy.wrap($label).closest('div').find('select.form-control').first();
          
            $target.should('be.visible').select(comRE, { force: true });
          });
        

        // 4) Persistência / API
        cy.intercept('POST', '**/gravarContratoFixoLote').as('postContrato');
        cy.contains('button', 'Salvar').should('be.enabled').click();

        cy.wait('@postContrato').then(({ response }) => {
          const { statusCode, body } = response;

          if (statusCode !== 200) {
            cy.salvarEvidencia('erro-api', {
              statusCode,
              body,
              mensagem: 'Erro ao salvar contrato via API.'
            });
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

        // 5) Sinal de retorno à tela
        cy.contains('button', 'Novo', { timeout: 15000 }).should('be.visible');
      });
    });
  });
});
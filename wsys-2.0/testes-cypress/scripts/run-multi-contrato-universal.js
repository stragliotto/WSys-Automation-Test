// run-multi-contrato-universal.js
// Execução multiusuário para a spec "contrato-fixo-universal" (data-driven via fixtures).
// Uso (exemplos):
//   node run-multi-contrato-universal.js --users=10 --dataset="contratos/compra/fob" --cenarios="datasets/brl-fixo-futuro-2526" --runTag=DEV --browser=chrome
//   node run-multi-contrato-universal.js --users=5 --dataset="contratos/compra/fob/viterra" --cenarios="datasets/a.json,datasets/b.json" --headless=false
//
// Notas:
// - DATASET_DIR e CENARIOS são repassados à spec universal via --env.
// - CENARIOS aceita lista separada por vírgula.
// - RUN_TAG compõe nomes de pastas e fica disponível no Cypress (Cypress.env('RUN_TAG')).
// - Evidências ficam em cypress/logs/contrato-universal/<RUN_TAG>/<usuario>/{screenshots,videos,output.log,resumo.txt}.
// - Ajuste o caminho da spec abaixo se necessário.

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// ============ CLI PARSE SIMPLES ============
const argv = process.argv.slice(2).reduce((acc, cur) => {
  const [k, v] = cur.replace(/^--/, '').split('=');
  acc[k] = v === undefined ? true : v;
  return acc;
}, {});

const TOTAL_USERS   = Number(argv.users || 5);
const DATASET_DIR   = argv.dataset || 'contratos/compra/fob';
const CENARIOS      = argv.cenarios || 'datasets/brl-fixo-futuro-2526';
const RUN_TAG       = argv.runTag || new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 12); // yyyymmddhhmm
const HEADLESS      = argv.headless !== 'false'; // default true
const BROWSER       = argv.browser || 'chrome';
const STAGGER_MS    = Number(argv.stagger || 500); // atraso entre spawns para aliviar login
const SPEC_PATH     = argv.spec || 'cypress/e2e/commoditites/precificacao/lancamentos/contratos/contrato-fixo-universal.cy.js';

// ⚠️ Senha e padrão de usuários (ajuste se quiser ler de arquivo)
const SENHA_PURA    = argv.senha || '*Dev,123';
const SENHA_ENC     = encodeURIComponent(SENHA_PURA);
const USER_PREFIX   = argv.prefix || 'user'; // vira user001, user002...
const START_INDEX   = Number(argv.startIndex || 1);

const usuarios = Array.from({ length: TOTAL_USERS }, (_, i) =>
  `${USER_PREFIX}${String(START_INDEX + i).padStart(3, '0')}`
);

// ============ EXECUÇÃO ============
(async function run() {
  console.log(`Iniciando ${TOTAL_USERS} instância(s) — RUN_TAG=${RUN_TAG}`);
  console.log(`Dataset: ${DATASET_DIR}`);
  console.log(`Cenários: ${CENARIOS}`);

  for (let i = 0; i < usuarios.length; i++) {
    const usuario = usuarios[i];

    const baseDir       = path.join('cypress', 'logs', 'contrato-universal', RUN_TAG, usuario);
    const screenshotsDir= path.join(baseDir, 'screenshots');
    const videosDir     = path.join(baseDir, 'videos');
    const outputLog     = path.join(baseDir, 'output.log');
    const summaryLog    = path.join(baseDir, 'resumo.txt');

    fs.mkdirSync(screenshotsDir, { recursive: true });
    fs.mkdirSync(videosDir, { recursive: true });

    // ENV que a spec universal espera + flags suas
    // Você já usa RUN_TAG nos nomes de evidência dentro da spec; aqui ele fica via Cypress.env também.
    const envVars = [
      `usuario=${usuario}`,
      `senha=${SENHA_ENC}`,
      `DATASET_DIR=${DATASET_DIR}`,
      `CENARIOS=${CENARIOS}`,
      `RUN_TAG=${RUN_TAG}`,
      `RUN_ID=${RUN_TAG}-${usuario}`, // útil para screenshots únicos se quiser usar
    ].join(',');

    // Config por-instância para isolar evidências
    const cfg = [
      `screenshotsFolder=${screenshotsDir}`,
      `videosFolder=${videosDir}`,
      `screenshotOnRunFailure=true`,
      `video=true`,
      `trashAssetsBeforeRuns=false`
    ].join(',');

    const outStream = fs.createWriteStream(outputLog, { flags: 'w', encoding: 'utf8' });

    const args = [
      'cypress',
      'run',
      HEADLESS ? '--headless' : '',
      '--browser', BROWSER,
      '--spec', SPEC_PATH,
      '--env', envVars,
      '--config', cfg
    ].filter(Boolean);

    const child = spawn('npx', args, { shell: true });

    child.stdout.pipe(outStream);
    child.stderr.pipe(outStream);

    child.on('exit', (code) => {
      const status = code === 0 ? '✅ SUCESSO' : '❌ FALHA';
      const resumo = `${status} - ${usuario} - exit=${code}\n`;
      fs.appendFileSync(summaryLog, resumo);
      console.log(resumo.trim());
    });

    child.on('error', (err) => {
      const msg = `Erro ao rodar Cypress para ${usuario}: ${err}\n`;
      fs.appendFileSync(summaryLog, msg);
      console.error(msg);
    });

    // pequeno atraso entre spawns
    if (i < usuarios.length - 1 && STAGGER_MS > 0) {
      await new Promise(r => setTimeout(r, STAGGER_MS));
    }
  }
})();

// Script node para teste de carga via tela no fluxo do Monitor de Mercado

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const totalUsuarios = 5;
const senha = '*Dev,123'; // senha normal
const specPath = 'cypress/e2e/fluxos/monitor-mercado/run-multi-contrato-monitor.cy.js';

const usuarios = Array.from({ length: totalUsuarios }, (_, i) =>
  `user${(i + 1).toString().padStart(3, '0')}`
);

usuarios.forEach((usuario) => {
  const logDir = path.join('cypress', 'logs', 'monitor-mercado', usuario);
  const screenshotsDir = path.join(logDir, 'screenshots');
  const videosDir = path.join(logDir, 'videos');
  const outputLog = path.join(logDir, 'output.log');
  const summaryLog = path.join(logDir, 'resumo.txt');

  fs.mkdirSync(screenshotsDir, { recursive: true });
  fs.mkdirSync(videosDir, { recursive: true });

  const envVars = `usuario=${usuario},senha=${encodeURIComponent(senha)}`;
  const configVars = `screenshotsFolder=${screenshotsDir},videosFolder=${videosDir},video=true,screenshotOnRunFailure=true`;

  const outStream = fs.createWriteStream(outputLog, {
    flags: 'w',
    encoding: 'utf8'
  });

  const cypress = spawn(
    'npx',
    [
      'cypress',
      'run',
      '--headless',
      '--browser',
      'chrome',
      '--spec',
      specPath,
      '--env',
      envVars,
      '--config',
      configVars
    ],
    {
      shell: true
    }
  );

  cypress.stdout.pipe(outStream);
  cypress.stderr.pipe(outStream);

  cypress.on('exit', (code) => {
    const status = code === 0 ? '✅ SUCESSO' : '❌ FALHA';
    const resumo = `${status} - ${usuario} - Código de saída: ${code}\n`;
    fs.appendFileSync(summaryLog, resumo);
    console.log(resumo.trim());
  });

  cypress.on('error', (err) => {
    const errorMsg = `Erro ao rodar Cypress para ${usuario}: ${err}\n`;
    fs.appendFileSync(summaryLog, errorMsg);
    console.error(errorMsg);
  });
});

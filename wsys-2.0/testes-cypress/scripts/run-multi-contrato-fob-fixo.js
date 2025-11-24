// Script node criado para realizarmos teste de carga utilizando o Cypress.
// O intuito é realizar teste de carga via tela.
// Para rodar esse teste, é necessário ter usuários preparados no banco no padrão (user001-user100)
// e com a senha setada abaixo.

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const totalUsuarios = 10; // Altere esse valor para definir quantos usuários serão testados
const senha = '*Dev,123'; // Senha padrão
const specPath = 'cypress/e2e/commoditites/precificacao/lancamentos/contratos/carga-contrato-fob-simulacao.cy.js';

const usuarios = Array.from({ length: totalUsuarios }, (_, i) =>
  `user${(i + 1).toString().padStart(3, '0')}`
);

usuarios.forEach((usuario) => {
  const logDir = path.join('logs', 'run-multi', usuario);
  const screenshotsDir = path.join(logDir, 'screenshots');
  const videosDir = path.join(logDir, 'videos');
  const outputLog = path.join(logDir, 'output.log');
  const summaryLog = path.join(logDir, 'resumo.txt');

  fs.mkdirSync(screenshotsDir, { recursive: true });
  fs.mkdirSync(videosDir, { recursive: true });

  const envVars = `usuario=${usuario},senha=${encodeURIComponent(senha)}`;
  const configVars = `screenshotsFolder=${screenshotsDir},videosFolder=${videosDir}`;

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

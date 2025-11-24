const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const webpack = require('@cypress/webpack-preprocessor');

module.exports = {
  e2e: {
    baseUrl: 'http://192.9.100.2:14586',
    trashAssetsBeforeRuns: false,

    defaultCommandTimeout: 15000,
    requestTimeout: 15000,
    responseTimeout: 15000,

    setupNodeEvents(on, config) {
      on('file:preprocessor', webpack({
        webpackOptions: {
          resolve: {
            alias: {
              '@utils': path.resolve(__dirname, 'cypress/support/utils'),
              '@commands': path.resolve(__dirname, 'cypress/support/commands'),
              '@logs': path.resolve(__dirname, 'cypress/logs'),
              '@fixtures': path.resolve(__dirname, 'cypress/fixtures') 
            },
            extensions: ['.js', '.json']
          }
        }
      }));

      on('task', {
        criarDiretorioSeNaoExistir(caminho) {
          if (!fs.existsSync(caminho)) {
            fs.mkdirSync(caminho, { recursive: true });
          }
          return null;
        },

        lerUltimoJsonDaPasta(pastaRelativa) {
          const pasta = path.resolve(__dirname, pastaRelativa);
          const arquivos = fs.readdirSync(pasta)
            .filter(f => f.endsWith('.json'))
            .map(f => ({
              nome: f,
              data: fs.statSync(path.join(pasta, f)).mtime
            }))
            .sort((a, b) => b.data - a.data);

          if (!arquivos.length) {
            throw new Error(`Nenhum JSON em ${pastaRelativa}`);
          }

          const caminhoJson = path.join(pasta, arquivos[0].nome);
          return JSON.parse(fs.readFileSync(caminhoJson, 'utf8'));
        },

        lerUltimoJsonDosLogsGerais() {
          const baseDir = path.resolve(__dirname, 'cypress/logs');
          let maisRecente = null;

          function buscarJsonsRecursivo(dir) {
            const itens = fs.readdirSync(dir, { withFileTypes: true });

            for (const item of itens) {
              const caminhoCompleto = path.join(dir, item.name);

              if (item.isDirectory()) {
                buscarJsonsRecursivo(caminhoCompleto);
              } else if (
                item.isFile() &&
                item.name.endsWith('.json') &&
                item.name.startsWith('sucesso_')
              ) {
                const stats = fs.statSync(caminhoCompleto);
                if (!maisRecente || stats.mtime > maisRecente.tempo) {
                  maisRecente = {
                    caminho: caminhoCompleto,
                    tempo: stats.mtime,
                  };
                }
              }
            }
          }

          buscarJsonsRecursivo(baseDir);

          if (maisRecente) {
            const conteudo = fs.readFileSync(maisRecente.caminho, 'utf8');
            return JSON.parse(conteudo);
          } else {
            throw new Error('Nenhum JSON de sucesso encontrado em logs/');
          }
        },

        validarRelatoriosExternamente(prefixo) {
          try {
            const scriptPath = path.resolve(__dirname, 'scripts/validarRelatorios.js');
            const stdout = execSync(`node "${scriptPath}" "${prefixo}"`, { encoding: 'utf8' });

            console.log(stdout);

            const temErro = stdout.includes('❌');
            return { sucesso: !temErro, mensagem: stdout.trim() };
          } catch (e) {
            return { sucesso: false, mensagem: e.message };
          }
        },

        exibirTabela({ titulo, resultados }) {
          const caminho = path.resolve(__dirname, 'cypress/logs/relatorio-final.json');
          const conteudo = {
            titulo,
            dataHora: new Date().toISOString(),
            resultados,
          };

          fs.writeFileSync(caminho, JSON.stringify(conteudo, null, 2), 'utf8');
          return null;
        }
      });

      return config;
    },

    env: {
      usuario: process.env.CYPRESS_usuario,
      senha: process.env.CYPRESS_senha,
      tags: process.env.tags
    }
  }
};

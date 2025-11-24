const fs = require('fs');
const path = require('path');

/**
 * Retorna o conteúdo do último arquivo JSON salvo na pasta especificada.
 * @param {string} pasta - Caminho da pasta a partir da raiz do projeto.
 * @returns {Object} Conteúdo do JSON mais recente.
 */
function obterUltimoJson(pasta) {
  const caminhoAbsoluto = path.join(__dirname, '..', '..', pasta);
  const arquivos = fs.readdirSync(caminhoAbsoluto)
    .filter(nome => nome.endsWith('.json') && nome.startsWith('sucesso_'))
    .sort()
    .reverse();

  if (!arquivos.length) {
    throw new Error(`Nenhum arquivo JSON encontrado na pasta ${pasta}`);
  }

  const arquivoMaisRecente = path.join(caminhoAbsoluto, arquivos[0]);
  const conteudo = fs.readFileSync(arquivoMaisRecente, 'utf-8');
  return JSON.parse(conteudo);
}

module.exports = { obterUltimoJson };

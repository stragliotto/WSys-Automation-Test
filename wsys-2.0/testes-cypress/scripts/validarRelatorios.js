const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const XLSX = require('xlsx');

const prefixo = process.argv[2];
const pasta = path.resolve(__dirname, '../cypress/downloads');

if (!prefixo) {
  console.error('❌ Você precisa passar o prefixo do arquivo como argumento.');
  process.exit(1);
}

function getUltimoArquivo(extensao) {
  const arquivos = fs.readdirSync(pasta)
    .filter(f => f.startsWith(prefixo) && f.endsWith(extensao))
    .map(f => ({
      nome: f,
      caminho: path.join(pasta, f),
      tempo: fs.statSync(path.join(pasta, f)).mtime.getTime()
    }))
    .sort((a, b) => b.tempo - a.tempo);

  return arquivos[0]?.caminho || null;
}

async function validarPdf(caminho) {
  try {
    const buffer = fs.readFileSync(caminho);
    const result = await pdfParse(buffer);
    return result.numpages > 0 && result.text.length > 10;
  } catch (e) {
    console.error('❌ Erro ao validar PDF:', e.message);
    return false;
  }
}

function validarExcel(caminho) {
  try {
    const buffer = fs.readFileSync(caminho);
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const dados = XLSX.utils.sheet_to_json(sheet);
    return dados.length > 0;
  } catch (e) {
    console.error('❌ Erro ao validar Excel:', e.message);
    return false;
  }
}

(async () => {
  const pdf = getUltimoArquivo('.pdf');
  const xlsx = getUltimoArquivo('.xlsx');

  if (!pdf) {
    console.error('❌ Nenhum PDF encontrado.');
  } else {
    const ok = await validarPdf(pdf);
    console.log(ok ? '✅ PDF válido.' : '❌ PDF inválido ou corrompido.');
  }

  if (!xlsx) {
    console.error('❌ Nenhum Excel encontrado.');
  } else {
    const ok = validarExcel(xlsx);
    console.log(ok ? '✅ Excel válido.' : '❌ Excel vazio ou corrompido.');
  }
})();
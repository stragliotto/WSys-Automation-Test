// criptografarSenha.js
const CryptoJS = require('crypto-js');

const SECRET_KEY = 'e0ea5c368691eccca2e8c1bd2b76caf93ebb6167ff4f9354bb613ffe62733e42';
const IV_HEX = '00000000000000000000000000000000'; // IV fixo para testes

function gerarSenhaCriptografada(senha) {
  const IV = CryptoJS.enc.Hex.parse(IV_HEX);
  const encrypted = CryptoJS.AES.encrypt(senha, CryptoJS.enc.Hex.parse(SECRET_KEY), {
    iv: IV,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });

  return IV_HEX + encrypted.ciphertext.toString(CryptoJS.enc.Hex);
}

for (let i = 1; i <= 100; i++) {
  const login = `user_teste_${i}`;
  const senhaCriptografada = gerarSenhaCriptografada('Rafarafa1@');
  console.log(`('${login}', '${senhaCriptografada}')`);
}

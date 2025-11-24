const crypto = require('crypto');
const fs = require('fs');

const secretKeyHex = 'e0ea5c368691eccca2e8c1bd2b76caf93ebb6167ff4f9354bb613ffe62733e42';
const key = Buffer.from(secretKeyHex, 'hex'); // 32 bytes (AES-256)

const users = [];

for (let i = 1; i <= 100; i++) {
  const login = `user${String(i).padStart(3, '0')}`;
  const senha = '*Dev,123';

  const iv = crypto.randomBytes(16);

  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  const encrypted = Buffer.concat([
    cipher.update(senha, 'utf8'),
    cipher.final(),
  ]);

  const resultHex = iv.toString('hex') + encrypted.toString('hex');

  users.push({ login, senha: resultHex });
}

fs.writeFileSync('usuarios.json', JSON.stringify(users, null, 2));
console.log('✅ Arquivo "usuarios.json" criado com sucesso com 100 logins criptografados.');

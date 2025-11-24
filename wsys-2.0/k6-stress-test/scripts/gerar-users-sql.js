const crypto = require('crypto');
const fs = require('fs');

const WSysSecurity = 'String retrieved from App.Config';
const password = '*Dev,123';

function encrypt(text, login) {
  const fullKey = WSysSecurity + login;
  const md5Key = crypto.createHash('md5').update(fullKey, 'utf8').digest();
  const tripleDesKey = Buffer.concat([md5Key, md5Key.slice(0, 8)]); // 24 bytes

  const cipher = crypto.createCipheriv('des-ede3', tripleDesKey, null);
  cipher.setAutoPadding(true);

  let encrypted = cipher.update(text, 'utf8', 'base64');
  encrypted += cipher.final('base64');

  return encrypted;
}

let output = '';

for (let i = 1; i <= 100; i++) {
  const user = `user${String(i).padStart(3, '0')}`;
  const encryptedPassword = encrypt(password, user);

  const insert = `-- ${user}
INSERT INTO TB_DIV_Usuario (Login, SG_Idioma, Senha, Nome_Usuario, Tp_Registro, ST_ExpirarSenha, ST_Registro, DT_AltSenha, Email_Padrao, ST_AlterarSenha, USR_AD, DT_Cad, DT_Alt, Timeout)
VALUES ('${user}', 'PTBR', '${encryptedPassword}', 'Usuário ${String(i).padStart(3, '0')}', 'U', 'N', 'A', GETDATE(), '${user}@wsys.inf.br', 'N', 'wsys', GETDATE(), GETDATE(), 0);\n`;

  output += insert;
}

// Salva no arquivo
fs.writeFileSync('insert_usuarios.sql', output, 'utf8');
console.log('Arquivo SQL gerado: insert_usuarios.sql');

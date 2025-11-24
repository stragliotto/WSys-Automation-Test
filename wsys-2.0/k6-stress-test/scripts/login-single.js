import http from 'k6/http';
import { check } from 'k6';

export const options = {
  vus: 1,
  iterations: 1,
};

export default function () {
  const payload = JSON.stringify({
    Login: 'user100',     // <- maiúsculo
    Senha: '69981f85ddf84bdf382849ca65e729e3c68129e577dab8dc7247e324affb4f9e', // <- hex lowercase
    Token: ''              // <- obrigatório
  });

  const res = http.post(
    'http://192.9.100.2:14356/api/login',
    payload,
    {
      headers: { 'Content-Type': 'application/json' },
      timeout: '10s',
    }
  );

  console.log(`status: ${res.status}`);
  console.log(`body:   ${res.body}`);

  check(res, {
    'login com sucesso': (r) => r.status === 200,
  });
}

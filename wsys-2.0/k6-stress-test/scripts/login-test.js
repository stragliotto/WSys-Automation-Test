import http from 'k6/http';
import { check, group } from 'k6';
import { Rate } from 'k6/metrics';
import { SharedArray } from 'k6/data';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';

export let errorRate = new Rate('errors');

// 1) Carrega os usuários com senha já criptografada (hexadecimal IV+ciphertext)
const usuarios = new SharedArray('usuarios', () =>
  JSON.parse(open('./usuarios.json'))
);

export const options = {
  scenarios: {
    ramp_login: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 50 },   // sobe para 50 VUs em 30s
        { duration: '30s', target: 100 },  // sobe para 100 VUs em mais 30s
        { duration: '1m',  target: 100 },  // mantém 100 VUs por 1m
        { duration: '30s', target: 0 },    // desce de volta a 0
      ],
    },
  },
  thresholds: {
    'http_req_duration': ['p(95)<800', 'p(99)<1200'], // latência sob SLA
    'errors': ['rate<0.01'],                          // <1% de erros
    'checks': ['rate>0.99'],                          // >99% de checks OK
  },
  summaryTrendStats: ['avg', 'min', 'max', 'p(90)', 'p(95)', 'p(99)'],
};

export default function () {
  // Cada VU (1..100) pega seu próprio usuário
  const usuario = usuarios[__VU - 1];

  group('Fluxo de login', () => {
    const payload = JSON.stringify({
      login: usuario.login,
      senha: usuario.senha,
      CD_Empresa: '0001',
      Token: '',
    });

    const res = http.post(
      'http://192.9.100.2:11537/api/login',
      payload,
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: '10s',
      }
    );

    const ok = check(res, {
      'status 200': (r) => r.status === 200,
      'tem token': (r) => {
        try {
          return JSON.parse(r.body).Token.length > 0;
        } catch (e) {
          return false;
        }
      },
    });

    if (!ok) {
      errorRate.add(1);
      console.error(`Login falhou para ${usuario.login} — status=${res.status}`);
    }
  });
}

export function handleSummary(data) {
  // Gera timestamp no formato YYYYMMDD_HHMMSS
  const now = new Date();
  const pad = (n) => n.toString().padStart(2, '0');
  const timestamp = `${now.getFullYear()}${pad(now.getMonth()+1)}${pad(now.getDate())}` +
                    `_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const baseName = `login-test-summary_${timestamp}`;

  // Retorna arquivos para a pasta test-results
  return {
    [`test-results/${baseName}.json`]: JSON.stringify(data, null, 2),
    [`test-results/${baseName}.html`]: htmlReport(data),
  };
}

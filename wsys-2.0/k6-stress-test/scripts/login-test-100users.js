import http from 'k6/http';
import { check, group } from 'k6';
import { Rate } from 'k6/metrics';
import { SharedArray } from 'k6/data';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.2/index.js';

export let errorRate = new Rate('errors');

// 1) Carrega os usuários com senha já criptografada (hexadecimal IV+ciphertext)
const usuarios = new SharedArray('usuarios', () =>
  JSON.parse(open('./usuarios.json'))
);

export const options = {
  scenarios: {
    login_100: {
      executor: 'per-vu-iterations',
      vus: 100,
      iterations: 1,
    },
  },
  thresholds: {
    // Ajuste de thresholds conforme resultados observados
    'http_req_duration': ['p(95)<2000', 'p(99)<2500'],  // latência sob SLA (95% em <2s, 99% em <2.5s)
    'errors':            ['rate<0.01'],                  // <1% de erros
    'checks':            ['rate>0.99'],                  // >99% de checks OK
  },
  summaryTrendStats: ['avg', 'min', 'max', 'p(50)', 'p(90)', 'p(95)', 'p(99)'],
};

export default function () {
  const usuario = usuarios[__VU - 1];
  group('Fluxo de login', () => {
    const payload = JSON.stringify({
      Login: usuario.login,
      Senha: usuario.senha,
      CD_Empresa: '0001',
      Token: '',
    });

    const res = http.post(
      'http://192.9.100.2:11537/api/login',
      payload,
      { headers: { 'Content-Type': 'application/json' }, timeout: '10s' }
    );

    const ok = check(res, {
      'status 200': (r) => r.status === 200,
      'tem token': (r) => {
        try { return JSON.parse(r.body).Token.length > 0; }
        catch (e) { return false; }
      },
    });

    if (!ok) {
      errorRate.add(1);
      console.error(`Login falhou para ${usuario.login} — status=${res.status}`);
    }
  });
}

export function handleSummary(data) {
  const now = new Date();
  const pad = (n) => n.toString().padStart(2, '0');
  const timestamp = now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) +
                    '_' + pad(now.getHours()) + pad(now.getMinutes()) + pad(now.getSeconds());
  const baseName = 'login-test-summary_' + timestamp;
  const jsonPath = 'test-results/' + baseName + '.json';
  const htmlPath = 'test-results/' + baseName + '.html';

  const out = {};
  out[jsonPath] = JSON.stringify(data, null, 2);
  out[htmlPath] = htmlReport(data);

  console.log('\n=== RESUMO DE 100 LOGINS SIMULTÂNEOS ===');
  console.log(textSummary(data, { indent: '  ', enableColors: true }));

  const httpReq = data.metrics.http_reqs || {};
  const errorsM = data.metrics.errors || {};
  const checksM = data.metrics.checks || {};
  const durationVals = data.metrics.http_req_duration && data.metrics.http_req_duration.values
    ? data.metrics.http_req_duration.values : {};

  console.log('\n-- Métricas Principais --');
  const printMetric = (label, value) => console.log(`${label}: ${value}`);
  printMetric('Req/s (avg)', httpReq.rate !== undefined ? httpReq.rate.toFixed(2) : '0.00');
  printMetric('Lat p50 (ms)', durationVals['p(50)'] !== undefined ? durationVals['p(50)'].toFixed(0) : '0');
  printMetric('Lat p90 (ms)', durationVals['p(90)'] !== undefined ? durationVals['p(90)'].toFixed(0) : '0');
  printMetric('Lat p95 (ms)', durationVals['p(95)'] !== undefined ? durationVals['p(95)'].toFixed(0) : '0');
  printMetric('Lat p99 (ms)', durationVals['p(99)'] !== undefined ? durationVals['p(99)'].toFixed(0) : '0');
  printMetric('Error Rate (%)', ((errorsM.rate || 0) * 100).toFixed(2));
  printMetric('Check Success Rate (%)', ((checksM.rate || 0) * 100).toFixed(2));

  return out;
}

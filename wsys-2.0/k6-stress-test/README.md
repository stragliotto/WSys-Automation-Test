# 🧪 Testes de Stress – k6 | Wsys 2.0

Esta pasta concentra os testes de **carga e stress** aplicados na API do sistema **Wsys 2.0**, utilizando a ferramenta [k6](https://k6.io/).

Nosso objetivo aqui é simular usuários reais acessando o sistema de forma simultânea para:

- Avaliar **resiliência da API**
- Detectar **gargalos de performance**
- Observar **comportamento em escala**
- Gerar **métricas reais de resposta**

---

## ⚙️ Estrutura do Projeto

```
k6-stress-test/
├── scripts/
│   └── login-simultaneo.js       ← Teste de login com 100 usuários
├── data/
│   └── usuarios.json             ← Dados criptografados para login
├── resultados/
│   └── ...                       ← (opcional) onde armazenar métricas
└── README.md
```

---

## 🚀 Execução do Teste

1. Instale o [k6](https://k6.io/docs/getting-started/installation/).
2. Navegue até a pasta `k6-stress-test`.
3. Execute o script:

```bash
k6 run scripts/login-simultaneo.js
```

Opcionalmente, defina variáveis via CLI ou `.env` para o endpoint da API:

```bash
k6 run -e BASE_URL=http://192.9.100.2 scripts/login-simultaneo.js
```

---

## 🔐 Dados de Teste

O arquivo `usuarios.json` contém 100 usuários de teste válidos:

- `user001` até `user100`
- Todos com a senha `*Dev,123` já **criptografada** no formato esperado pela API

Esse setup foi gerado com base na chave AES do sistema e estrutura compatível com a criptografia usada no login real.

---

## 📊 Métricas Avaliadas

Durante a execução, o k6 entrega métricas como:

- `vus` (usuários simultâneos)
- `http_req_duration` (tempo de resposta)
- `http_req_failed` (erros de requisição)
- `rps` (requisições por segundo)

Essas métricas podem ser estendidas para exportação via **InfluxDB + Grafana** (futuramente).

---

## 🧠 Observações Técnicas

- O login exige que os usuários existam nas tabelas `TB_DIV_Usuario` e `TB_DIV_Usuario_X_Empresa`.
- O endpoint testado é protegido com autenticação e requer senha criptografada em AES-CBC.
- A criptografia foi aplicada previamente via Node.js para evitar problemas de compatibilidade com o `crypto` do k6.

---

> Testes de stress não servem pra quebrar a aplicação.  
> Servem pra provar que ela **aguenta o tranco**.

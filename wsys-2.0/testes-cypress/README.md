# Projeto de Automação de Testes – Sistema Wsys

## ✅ Visão Geral

**Objetivo:** Implantar uma estrutura completa de automação de testes no sistema Wsys, abrangendo E2E, integração, carga e stress testing, com foco em estabilidade do sistema, cobertura das funcionalidades críticas e validação confiável em ambiente interno.

## 🛠️ Ferramentas Utilizadas

- **Cypress** – testes E2E, UI e integração via intercepts
- **Node.js** – scripts auxiliares, leitura de arquivos, validação de PDF/Excel
- **pdf-parse** e **xlsx** – validação de relatórios exportados
- **GitHub Actions** – integração contínua (em implantação)
- **k6** – testes de carga e stress via API (login simultâneo)

---

## 📁 Estrutura do Projeto

A automação está organizada com base em **fluxos reais do sistema**, mantendo uma separação clara e funcional entre:

- Especificações de teste (`cypress/e2e`)
- Dados fixos de entrada (`cypress/fixtures`)
- Evidências e logs de execução (`cypress/logs`)
- Comandos Cypress reutilizáveis (`cypress/support/commands`)
- Scripts auxiliares para execução paralela (`/scripts`)
- Configurações e variáveis de ambiente (`cypress.config.js`, `.env`)

### 🌐 `cypress/e2e/` — Testes organizados por domínio de negócio

Contém as specs de teste Cypress divididas por área funcional do sistema Wsys:

Subpastas:
- `auth/`: Login, autenticação e fluxo inicial
- `commodities/`: Contratos, precificação, lançamentos
- `etapas-fluxos/`: Funções reutilizáveis para compor fluxos completos
- `financeiro/`: Validação de relatórios, notas, movimentações financeiras
- `fluxos/`: Execuções encadeadas ponta-a-ponta (como `fluxo-cif-porto`)
- `logistica/`: Pesagem, pedidos, trocas, movimentações físicas

> Cada spec está ligada a um fluxo, tela ou funcionalidade específica. Algumas são responsáveis por apenas uma etapa, outras encadeiam funções reutilizáveis.

### 📦 `cypress/fixtures/` — Dados fixos de entrada para os testes

Fixtures são arquivos `.json` com dados que o teste usa pra preencher campos ou montar cenários.

Exemplos:
- `contratos/fob-fixo.json`: Dados para contrato FOB
- `pesagem/cif-porto.json`: Dados usados na tela de pesagem
- `monitor/agrupamento.json`: Dados para criar monitores

Exemplo real:

```json
{
  "tipoMovimento": "E",
  "produto": "SOJA",
  "modal": "BBI",
  "safra": "2025",
  "quantidade": "10000",
  "tipoFrete": "CIF Porto",
  "valorProposto": "12000",
  "cliente": {
    "nomeBusca": "idecio angelo",
    "codigoLista": "0000000095"
  }
}
```

> Apenas os dados de entrada conhecidos e estáticos ficam aqui. Os dados gerados durante a execução (como número de contrato, ticket, empresa) são salvos automaticamente em `cypress/logs` para reaproveitamento posterior.

### 📂 `cypress/logs/` — Resultados e evidências dos testes

Armazena tudo o que foi gerado ou validado durante o teste, como:

- Contratos criados
- Tickets de pesagem
- PDFs e Excel baixados
- Screenshots
- Vídeos
- Logs de execução por usuário

Exemplo real:

```json
{
  "contrato": "13333",
  "empresa": "0009 - WSYS - SORRISO",
  "placa": "AUTOPES",
  "ticket": "29996",
  "criadoEm": "2025-07-25T17:15:15.262Z"
}
```

> As pastas são separadas por fluxo (ex: `fluxo-cif-porto`, em caso de múltiplos usuários: `monitor-mercado/user001/`, `user002/`, etc.), o que permite reaproveitar os dados nas etapas seguintes.

### 🔁 `cypress/support/commands/` — Comandos Cypress personalizados

Comandos reutilizáveis que encapsulam interações complexas da interface, como selects, inputs, autocomplete e ações em tabelas.

Exemplos:
- `cy.selecionarOpcao(placeholder, textoOpcao)`
- `cy.selecionarSelectPorLabel(label, valor)`
- `cy.selecionarCampoComTabelaDeSugestoes(label, valor)`
- `cy.clickActionByTitle('Excluir')`
- `cy.preencherAutocompleteMUI()`
- `cy.login(usuario, senha)`

Esses comandos padronizam a interação com a interface, melhorando legibilidade e manutenção dos testes.

### 🧠 `cypress/support/utils/` — Funções auxiliares (não-Cypress)

Funções JavaScript auxiliares que não fazem parte da API do Cypress, mas são úteis nos comandos ou specs, como formatação de texto, manipulação de datas, geração de nomes únicos etc.

### 🔧 `cypress/support/e2e.js` — Setup global dos testes

Esse arquivo roda antes de cada spec e é responsável por:

- Importar os comandos customizados
- Configurar exceções globais (se necessário)
- Definir qualquer comportamento comum a todos os testes

### ⚙️ `cypress.config.js` — Configuração global do Cypress

Arquivo que define:

- `baseUrl` (vindo do `.env`)
- Timeout padrão para comandos (`defaultCommandTimeout`)
- `screenshotOnRunFailure = true`
- `video = true`
- Registro das `cy.task()` no `setupNodeEvents`, incluindo validação de PDF/Excel e leitura de logs

### 🔐 `.env` e `.env.example` — Variáveis sensíveis para rodar os testes

Exemplo:

```
CYPRESS_usuario=user001
CYPRESS_senha=*Dev,123
CYPRESS_baseUrl=http://192.9.100.2
```

Essas variáveis são acessadas com `Cypress.env()` dentro dos testes e também usadas em scripts Node para execução paralela.

Nunca versionar o `.env`. Mantenha um `.env.example` com as mesmas chaves mas sem valores reais.

### 🚀 `/scripts` — Execuções paralelas com múltiplos usuários

Um exemplo é o `run-multi-contrato-fob-fixo.js`, que executa múltiplas instâncias do Cypress usando `child_process.spawn()`. Cada execução:

- Usa um usuário diferente (`user001`, `user002`, ...)
- Salva prints, vídeos, logs em `logs/run-multi/<usuario>/`
- Gera `output.log` e `resumo.txt` com o status da execução

Esse setup permite simular concorrência real via interface e ajuda a detectar problemas de instabilidade do sistema com múltiplos acessos simultâneos.

---

## 🧪 Execução de Fluxos Automatizados

### 🧵 Execução normal

Todos os testes podem ser rodados isoladamente com `npx cypress open` ou `npx cypress run --spec <caminho>`.

Os fluxos completos utilizam dados encadeados via arquivos `.json` na pasta `logs/`, permitindo que um contrato criado em um teste seja reutilizado em outros (ex: liberação de pedido, pesagem, aplicação de nota).

### 🔄 Execução em paralelo (stress/carga)

Scripts Node foram criados para simular múltiplos usuários utilizando o sistema ao mesmo tempo.

Exemplo:

```bash
node run-multi-contrato-fob-fixo.js
```

Isso dispara múltiplas execuções Cypress com:

- Login simultâneo
- Criação de contratos via tela
- Gravação de prints e vídeos por usuário
- Armazenamento dos resultados em `cypress/logs/monitor-mercado/user001`, `user002`, etc.

> O objetivo é validar o comportamento do sistema em situações de concorrência real, reproduzindo cenários como os que ocorrem em produção.

### 🧱 Banco de dados para stress testing

Existe um banco de dados dedicado com **100 usuários válidos**, de `user001` até `user100`, todos com a mesma senha:

```
Senha: *Dev,123
```

Esses usuários estão cadastrados corretamente nas tabelas `TB_DIV_Usuario` e `TB_DIV_Usuario_X_Empresa`, permitindo login via API e tela.

Esse setup é usado tanto em testes com k6 (API login) quanto nos testes Cypress com múltiplas instâncias.

---

## 📋 Catálogo de Fluxos Automatizados

| Fluxo | Descrição | Status |
|-------|-----------|--------|
| Contrato CIF Porto (E2E) | Criação, liberação, dólar PTAX, pesagem e nota | ✅ |
| Contrato FOB + FL (E2E) | Criação + 2 pesagens + 2 notas (entrada/saída) | ✅ |
| Precificação com Componente | Geração e validação de relatório Excel | ✅ |
| Extrato do Produtor | Geração e validação de PDF e Excel | ✅ |
| Monitor de Mercado | Criação de grupos e lançamento de contrato | ✅ |
| Stress de Contratos Monitor | Execução Cypress com múltiplos usuários via Node | ✅ |
| Stress de Login (API) | Execução com k6 e usuários criptografados | ✅ |
| Exclusão de Grupo Monitor | Exclui grupo já existente na aba "Monitor" | ✅ |

---

## 🤔 Dúvidas, melhorias e aprendizados

Essa automação foi construída pensando em escalabilidade, clareza e reaproveitamento.  
Ainda assim, como todo projeto real, ela está **em constante evolução**.

Se você tiver dúvidas, sugestões de melhoria ou quiser contribuir, **sinta-se à vontade para perguntar ou propor algo novo**.

> E se em algum momento algo parecer difícil ou confuso, **explore, pesquise, experimente**.  
> A documentação oficial do Cypress e a comunidade são aliadas poderosas — e aprender fazendo é o que mais fortalece um bom profissional.

Aqui você vai encontrar espaço pra testar ideias, errar, melhorar e, principalmente, **entender o porquê de cada decisão**.

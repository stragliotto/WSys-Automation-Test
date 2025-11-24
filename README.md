# ⚙️ Automação de Testes – Sistema Wsys 2.0

Bem-vindo ao repositório central de **automação de testes do Wsys 2.0**, um sistema robusto para o setor agroindustrial.

Este repositório reúne testes automatizados de diferentes naturezas — **funcionais, integração, carga e stress** — utilizando as ferramentas **Cypress** e **k6** de forma estratégica, modular e escalável.

> 🔍 Nosso foco: **estabilidade, confiabilidade e performance real** em cenários críticos de negócio.

---

## 🧱 Estrutura do Repositório

```
/WSys-Automation-Test
├── README.md                     ← Visão geral (este arquivo)
└── wsys-2.0/
    ├── testes-cypress/          ← Testes E2E/UI com Cypress
    └── k6-stress-test/          ← Testes de carga/stress com k6
```

Cada pasta possui sua própria documentação interna detalhada (`README.md`), cobrindo arquitetura, exemplos, estrutura de dados, execução e padrões adotados.

---

## 📦 Instalação e Execução

> Após clonar o repositório, instale as dependências de cada projeto separadamente:

### 🔹 Cypress

```bash
cd wsys-2.0/testes-cypress
npm install
```

### 🔹 k6

```bash
cd wsys-2.0/k6-stress-test
npm install
```

Após isso, já será possível executar os testes conforme instruções nos respectivos READMEs internos.

---

## 🛠️ Ferramentas Utilizadas

| Ferramenta | Finalidade |
|-----------|------------|
| **Cypress** | Testes de interface e fluxos completos do sistema |
| **Node.js** | Scripts para execução paralela e controle de dados |
| **k6** | Testes de stress via API, com simulação de usuários simultâneos |

---

## 🚀 Destaques Técnicos

- 🔄 Execução paralela de múltiplos usuários via **scripts Node**
- 📄 Validação externa de relatórios **PDF/Excel** baixados
- 📦 Dados de entrada padronizados por fixtures JSON
- 🧪 Testes com **usuários de stress** previamente populados no banco
- 🧱 Integração com pipelines CI/CD em fase de estruturação
- 📂 Organização por **aplicação e ferramenta**, pronta para escalar

---

## 📚 Aplicação Automatizada

Atualmente cobrimos a aplicação **Wsys 2.0**.

| Aplicação | Testes Cypress | Testes k6 |
|-----------|----------------|-----------|
| `wsys-2.0` | ✅ [`testes-cypress`](./wsys-2.0/testes-cypress/) | ✅ [`k6-stress-test`](./wsys-2.0/k6-stress-test/) |

Outras aplicações como `warehouse` ou `fiscal` podem ser adicionadas seguindo a mesma estrutura modular.

---

## 📈 Por que essa estrutura importa?

- Facilita a evolução contínua sem bagunçar o repositório
- Suporta múltiplas ferramentas com independência
- Permite CI/CD separado por aplicação/ferramenta
- Deixa claro **quem testa o quê, como e por quê**

---

> Este repositório não é só um conjunto de testes.  
> É um **instrumento de qualidade real**, com visão técnica, consistência e foco no que importa pro sistema não quebrar.

---

## 🤔 Dúvidas, melhorias e aprendizados

Essa automação foi construída pensando em escalabilidade, clareza e reaproveitamento.  
Ainda assim, como todo projeto real, ela está **em constante evolução**.

Se você tiver dúvidas, sugestões de melhoria ou quiser contribuir, **sinta-se à vontade para perguntar ou propor algo novo**.

> E se em algum momento algo parecer difícil ou confuso, **explore, pesquise, experimente**.  
> A documentação oficial do Cypress e a comunidade são aliadas poderosas — e aprender fazendo é o que mais fortalece um bom profissional.

Aqui você vai encontrar espaço pra testar ideias, errar, melhorar e, principalmente, **entender o porquê de cada decisão**.

---
👨‍💻 *Feito com coragem, café e muito `.should('be.visible')`.*

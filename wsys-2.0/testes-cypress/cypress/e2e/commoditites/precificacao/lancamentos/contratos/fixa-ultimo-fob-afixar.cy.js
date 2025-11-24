// cypress/e2e/commodities/precificacao/lancamentos/contratos/fixar-contrato-fob.cy.js
// Fluxo: localizar o último contrato FOB “a fixar” (via log), filtrar na lista e abrir o modal de fixação
// OBS: Mantém teu padrão de specs estáveis. Depois, quando virar função, a gente troca o "lerUltimoJsonDaPasta"
// por retorno encadeado (sem tocar em disco).

import { taggedDescribe, taggedIt } from '../../../../../support/utils/tagged';
import '../../../../../support/commands/log-commands';
import contratoFOBfixar from '../../../../../fixtures/contratos/fob-afixar.json'; // para reaproveitar quantidade padrão

taggedDescribe('Contratos - Fixações', ['@critico', '@regressivo'], () => {
    beforeEach(() => {
        cy.login(Cypress.env('usuario'), Cypress.env('senha'));
    });

    taggedIt('Fixar contrato FOB criado recentemente', ['@critico'], () => {
        // 1) Lê o JSON mais recente gerado pela spec de criação (TUA TASK JÁ EXISTE)
        cy.task('lerUltimoJsonDaPasta', 'cypress/logs/criar-contrato-fob-afixar').then((log) => {
            expect(log, 'log encontrado').to.have.property('numero');
            const numero = String(log.numero);
            const valorFixado = String(contratoFOBfixar.quantidade); // usa o mesmo valor padrão da fixture (ajuste se quiser)

            // 2) Abre a tela e filtra pelo número do contrato
            cy.visit('/graos/contratos');

            // intercept para sincronizar a busca por Nr_Contrato 
            cy.intercept({
                method: 'GET',
                url: '**/api/graos/contrato**',
                query: { Nr_Contrato: numero },
            }).as('buscarContrato');

            cy.get('input[name="Nr_Contrato"], #Nr_Contrato, input[placeholder*="Contrato"]')
                .first()
                .should('be.visible')
                .clear()
                .type(numero);

            cy.contains('button', 'Buscar').should('be.enabled').click();

            cy.wait('@buscarContrato').its('response.statusCode').should('be.within', 200, 299);

            // já esperou @buscarContrato

            // pega a linha retornada e valida a 2ª coluna (Nr. Contrato)
            cy.get('.MuiTableBody-root > .MuiTableRow-root', { timeout: 10000 })
                .should('have.length.at.least', 1)
                .first()
                .as('linhaContrato');

            cy.get('@linhaContrato')
                .find('td').eq(1) // 2ª coluna (zero-based)
                .scrollIntoView()
                .should(($td) => {
                    expect($td.text().trim()).to.eq(numero);
                });

            cy.clickActionByTitle('Fixar');
            // 3) Abre o modal de “Alocar/Fixar” a partir da linha do contrato
            cy.get('@linhaContrato').within(() => {
                // tente por ícone/título/aria-label; ajuste se tua UI tiver outro title, ex.: "Alocar", "Fixar", "Editar Fixação"
                cy.get('[title*="Fixar"], [aria-label*="Fixar"]').first().click({ force: true });
            });

            // 4) Modal de fixação: preencher 3 linhas na coluna “Quantidade Fixada” navegando via TAB
            // Intercept do cálculo (essa rota é /api/gras/** no teu projeto)
            cy.intercept('POST', '**/api/gras/contrato/calculaFixacaoGrupoComponente*').as('calcFix');

            // garante que o modal abriu e coloca foco nele
            cy.get('.MuiDialog-paper').should('be.visible').click('topLeft', { force: true });

            // helper curto para N tabs reais
            const realTab = (n = 1) => { for (let i = 0; i < n; i++) cy.realPress('Tab'); };

            // chega no 1º campo “Quantidade Fixada” (pelo que você mediu, são 3 TABs)
            realTab(3);

            // preenche 3 linhas (sem Enter para não submeter o modal)
            for (let i = 0; i < 3; i++) {
                cy.focused()
                    .clear({ force: true })
                    .type(valorFixado, { force: true });

                if (i < 2) realTab(3); // próxima linha da mesma coluna
            }

            // sai do campo para “comitar” a 3ª linha
            realTab(1);

            // espera o cálculo responder (se a tela dispara ao editar)
            cy.wait('@calcFix', { timeout: 20000 }).its('response.statusCode').should('be.within', 200, 299);

            // salva o modal explicitamente (evita Enter que pode submeter a tela inteira)
            cy.get('.MuiDialog-paper').within(() => {
                cy.contains('button', /^Salvar$/)
                    .should('be.visible')
                    .and('not.be.disabled')
                    .click({ force: true });
            });

            // 5) (Opcional) Validação pós-modal:
            //    - se a tela fizer refresh, você pode aguardar um GET da lista
            //    - ou checar um snackbar de sucesso, etc. Mantive simples para estabilidade.

            // Exemplo de refresh: esperar a lista novamente pelo Nr_Contrato já filtrado
            cy.wait('@buscarContrato', { timeout: 20000 }).its('response.statusCode').should('be.within', 200, 299);

            // Confirma que continua vendo o contrato
            cy.contains('.MuiTableBody-root tr', numero).should('be.visible');
        });
    });
});

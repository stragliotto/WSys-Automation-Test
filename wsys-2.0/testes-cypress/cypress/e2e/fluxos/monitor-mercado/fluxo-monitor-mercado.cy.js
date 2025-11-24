import { cadastrarGrupoMonitorado } from '../../etapas-fluxos/monitor-mercado/f-cadastrar-monitor';
import { criarContratoViaMonitor } from '../../etapas-fluxos/monitor-mercado/f-criar-contrato';
import '@commands/log-commands';
import '@commands/select-genericos';

describe('Fluxo completo: criação de grupo monitorado e contrato via Monitor de Mercado', () => {
  const usuario = Cypress.env('usuario');
  const senha = Cypress.env('senha');

  const dados = {
    grupo: `Grupo ${usuario}`,
    empresa: '0009 - WSYS - SORRISO',
    produto: '0000001 - SOJA',
    cidade: '5107925 - SORRISO - MT',
  };

  it('Executa fluxo completo do Monitor de Mercado', () => {
    cy.login(usuario, senha);
    cy.visit('/graos/monitormercado');

    cy.selecionarOpcao('Empresa', dados.empresa);
    cy.selecionarOpcao('Produto', dados.produto);

    cy.contains('button', 'Buscar').should('be.enabled').click();
    cy.get('table').should('exist');

    cy.selecionarCheckboxDoGrid(0);
    cy.contains('button', 'Monitorar').should('be.enabled').click();

    cadastrarGrupoMonitorado({
      grupo: dados.grupo,
      cidade: dados.cidade
    });

    criarContratoViaMonitor({
      produto: dados.produto,
      empresa: dados.empresa
    });
  });
});

import { validarRelatorioExtratoProdutor } from '../etapas-fluxos/relatorios-criticos/f-extrato-produtor';
import { validarRelatorioPrecificacaoComponente } from '../etapas-fluxos/relatorios-criticos/f-precificacao-com-componente';
import { validarRelatorioAprovacaoProcessaFinanceiro } from '../etapas-fluxos/relatorios-criticos/f-aprovacao-processa-financeiro';

describe('Fluxo de validação dos relatórios críticos', () => {
  beforeEach(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
  });
  
    it('Valida relatório: Aprovação e Processamento Financeiro de Contratos', () => {
    validarRelatorioAprovacaoProcessaFinanceiro();
  });

  it('Valida relatório: Extrato do Produtor', () => {
    validarRelatorioExtratoProdutor();
  });

  it('Valida relatório: Precificação com Componente - Entrada', () => {
    validarRelatorioPrecificacaoComponente('Entrada');
  });

  it('Valida relatório: Precificação com Componente - Saída', () => {
    validarRelatorioPrecificacaoComponente('Saída');
  });

});

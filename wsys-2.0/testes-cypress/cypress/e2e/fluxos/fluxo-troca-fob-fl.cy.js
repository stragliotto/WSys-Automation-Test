import { taggedDescribe, taggedIt } from '../../support/utils/tagged';

// Etapas do fluxo
import { criarContratoFob } from '../etapas-fluxos/troca-nota/fob-fl/f-criar-contrato-fob';
import { liberarPedidoUltimoContrato } from '../etapas-fluxos/troca-nota/fob-fl/f-libera-pedido-ultimo-ctr';
import { fCadastrarPtax } from '../etapas-fluxos/f-ptax';
import { liberarEmbarque } from '../etapas-fluxos/troca-nota/fob-fl/f-liberar-embarque';
import { planejamentoEmbarque } from '../etapas-fluxos/troca-nota/fob-fl/f-planejamento-embarque';
import { ordemEmbarque } from '../etapas-fluxos/troca-nota/fob-fl/f-ordem-embarque';
import { realizarPesagemFobFL } from '../etapas-fluxos/troca-nota/fob-fl/f-pesagem-fob-fl';
import {
  aplicarNotaEntradaFobFL,
  aplicarNotaSaidaFobFL
} from '../etapas-fluxos/troca-nota/fob-fl/f-aplica-fob-fl';

taggedDescribe('Fluxo completo FOB + FL', ['@regressivo'], () => {
  beforeEach(() => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));
  });

  taggedIt('Executa fluxo completo FOB + Formação de Lote', ['@fluxo', '@critico'], () => {
    criarContratoFob();
    liberarPedidoUltimoContrato();
    fCadastrarPtax();
    liberarEmbarque();
    planejamentoEmbarque();
    ordemEmbarque();
    realizarPesagemFobFL();
    aplicarNotaEntradaFobFL();
    aplicarNotaSaidaFobFL();
  });
});

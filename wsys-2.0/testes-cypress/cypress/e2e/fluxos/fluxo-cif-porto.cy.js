import { taggedDescribe, taggedIt } from '@utils/tagged';
import { fCriarContratoCifPorto } from '../etapas-fluxos/pesagem-simples/cif-porto/f-criar-contrato-cifporto';
import { fLiberaPedidoCifPorto } from '../etapas-fluxos/pesagem-simples/cif-porto/f-libera-pedido-cifporto';
import { fCadastrarPtax } from '../etapas-fluxos/f-ptax';
import { fRealizarPesagemCifPorto } from '../etapas-fluxos/pesagem-simples/cif-porto/f-pesagem-cifporto';
import { fAplicarNotaPesagemCifPorto } from '../etapas-fluxos/pesagem-simples/cif-porto/f-aplica-cifporto';

// 🔁 Fluxo completo CIF Porto (Contrato ➜ Pedido ➜ PTAX ➜ Pesagem ➜ Aplicação de Nota)
taggedDescribe('Fluxo completo CIF Porto', ['@regressivo'], () => {
  taggedIt('Executa todas as etapas do fluxo CIF Porto', ['@regressivo', '@critico'], () => {
    cy.login(Cypress.env('usuario'), Cypress.env('senha'));

    // Etapa 1: Criar contrato
    fCriarContratoCifPorto().then((dadosContrato) => {
      // Etapa 2: Liberar pedido usando dados do contrato
      fLiberaPedidoCifPorto(dadosContrato);

      // Etapa 3: Cadastrar PTAX (não depende de contrato)
      fCadastrarPtax();

      // Etapa 4: Realizar pesagem (recebe contrato e retorna ticket)
      fRealizarPesagemCifPorto(dadosContrato).then((dadosPesagem) => {
        // Etapa 5: Aplicar nota vinculada à pesagem
        fAplicarNotaPesagemCifPorto(dadosPesagem);
      });
    });
  });
});
import dadosPesagem from '@fixtures/pesagem/cif-porto.json';
import '@commands/log-commands';
import '@commands/select-genericos';
import '@commands/click-genericos';
import '@commands/input-genericos';
import 'cypress-wait-until';

export function fRealizarPesagemCifPorto(contrato) {
  const numeroContrato = contrato.numero.toString();
  const empresa = contrato.empresa;

  cy.intercept('GET', '/api/balanca/pesagem*').as('getPesagem');
  cy.visit('/balanca/pesagens');
  cy.contains('button', 'Pesagem Simples').click();

  // Preenchimento
  cy.preencherPorPlaceholder('Placa Veículo', dadosPesagem.placa);
  cy.preencherPorPlaceholder('Peso Bruto', dadosPesagem.pesoBruto);
  cy.preencherPorPlaceholder('Peso Tara', dadosPesagem.pesoTara);
  cy.selecionarOpcao('UF', dadosPesagem.uf);
  cy.selecionarOpcao('Empresa', empresa);
  cy.selecionarSelectPorLabel('Transgênia', dadosPesagem.transgenia);
  cy.selecionarOpcao('Tipo Pesagem', dadosPesagem.tipoPesagem);
  cy.selecionarOpcao('Movimento Pesagem', dadosPesagem.movimento);
  cy.selecionarOpcao('Produto', dadosPesagem.produto);
  cy.selecionarSelectPorLabel('Operação SImbólica', dadosPesagem.operacaoSimbolica);
  cy.selecionarOpcao('Cidade destino', dadosPesagem.cidadeDestino);
  cy.selecionarOpcaoPorIndice('Local E/D', dadosPesagem.localIndex);
  cy.preencherAutocompleteMUI(
    'Cliente/Fornecedor (Filtrar por Código, Nome ou CNPJ/CPF)',
    dadosPesagem.cliente
  );

  // Contrato
  const contratoEsperado = `Ctr ${numeroContrato} - IDECIO ANGELO LOCATELLI`;
  cy.get('input[placeholder="Contrato"]')
    .clear()
    .type(contratoEsperado)
    .wait(500);

  cy.get('.MuiAutocomplete-popper li')
    .should('have.length', 1)
    .first()
    .click();

  cy.get('input[placeholder="Contrato"]')
    .invoke('val')
    .should('eq', contratoEsperado);

  // Rateio
  cy.get('input[placeholder="Ps. Rateado"]')
    .clear()
    .type(dadosPesagem.rateio);

  cy.get('button i.fa-plus')
    .parents('button')
    .should('be.visible')
    .and('not.be.disabled')
    .click({ force: true });

  // Salvar
  cy.contains('button', 'Salvar')
    .should('be.visible')
    .and('not.be.disabled')
    .click();

  // Valida ticket e retorna
  return cy.wait('@getPesagem').then(({ response, request }) => {
    expect(response.statusCode).to.eq(200);

    const match = request.url.match(/ID_Ticket=(\d+)/);
    const ticket = match?.[1];
    expect(ticket, 'Ticket gerado').to.exist;

    const dados = {
      contrato: numeroContrato,
      empresa,
      placa: dadosPesagem.placa,
      ticket,
      criadoEm: new Date().toISOString()
    };

    cy.salvarEvidencia('pesagem-cif-porto', dados);

    return cy.wrap(dados);
  });
}

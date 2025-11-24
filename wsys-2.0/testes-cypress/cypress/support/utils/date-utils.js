// Essa função serve para informar campos de data inicio e final automaticamente.
// Aqui a data inicial é definida como a data atual e a data final, 1 mês de diferença pra frente
export function obterPeriodoEntrega() {
  const hoje = new Date()
  const pad = n => n.toString().padStart(2, '0')

  const dataInicio = `${hoje.getFullYear()}-${pad(hoje.getMonth() + 1)}-${pad(hoje.getDate())}`

  const dataFinalObj = new Date(hoje)
  dataFinalObj.setMonth(dataFinalObj.getMonth() + 1)
  const dataFinal = `${dataFinalObj.getFullYear()}-${pad(dataFinalObj.getMonth() + 1)}-${pad(dataFinalObj.getDate())}`

  return { dataInicio, dataFinal }
}

import { amostra } from '../data/amostra';

export const USD_BRL = amostra.conversao_brl.taxa_usd_brl;
export const CONVERSION_NOTE = 'Conversão ilustrativa: US$ 1 = R$ 5,40, taxa fixa definida em 16/12/2026. Não é cotação ao vivo.';
export const categories: Record<string, string> = {
  FOOD_AND_DRINK: 'Alimentação e bebidas', TRANSPORTATION: 'Transporte', LOAN_PAYMENTS: 'Pagamento de dívidas',
  GENERAL_MERCHANDISE: 'Compras em geral', TRAVEL: 'Viagens', PERSONAL_CARE: 'Cuidados pessoais',
  RENT_AND_UTILITIES: 'Aluguel e contas', TRANSFER_IN: 'Transferências de entrada', TRANSFER_OUT: 'Transferências de saída',
};
export type Transaction = typeof amostra.transacoes[number];
export type Account = typeof amostra.contas[number];
export type Answer = {
  kind: 'accounts' | 'balances' | 'transactions' | 'summary' | 'unsupported';
  text: string; brl: boolean; start: string; end: string; count: number;
  accounts: Account[]; transactions: Transaction[];
  groups: { name: string; value: number }[];
  totals: { incoming: number; outgoing: number; consumption: number; debt: number; pending: number };
};
export const dateLabel = (value: string) => value.split('-').reverse().join('/');
export function money(value: number | null, brl = false): string {
  if (value === null) return 'Não informado';
  const usd = `US$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return brl ? `${usd} · R$ ${(value * USD_BRL).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : usd;
}
export const isConsumption = (t: Transaction) => t.valor > 0 && t.categoria !== 'LOAN_PAYMENTS' && !t.categoria.startsWith('TRANSFER');
export function summarize(rows: Transaction[]) {
  const confirmed = rows.filter(t => !t.pendente);
  const sum = (list: Transaction[]) => Math.round(list.reduce((total, t) => total + Math.abs(t.valor), 0) * 100) / 100;
  return {
    incoming: sum(confirmed.filter(t => t.valor < 0)), outgoing: sum(confirmed.filter(t => t.valor > 0)),
    consumption: sum(confirmed.filter(isConsumption)), debt: sum(confirmed.filter(t => t.valor > 0 && t.categoria === 'LOAN_PAYMENTS')),
    pending: sum(rows.filter(t => t.pendente)),
  };
}
export function answerQuestion(question: string): Answer {
  const q = question.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  let start = amostra.periodo.inicio, end = amostra.periodo.fim;
  const months = ['janeiro','fevereiro','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  const month = months.findIndex(m => q.includes(m));
  const year = q.match(/\b(20\d{2})\b/)?.[1] ?? '2026';
  if (month >= 0 || /este mes|nesse mes|mes atual/.test(q)) {
    const m = month >= 0 ? month + 1 : 12;
    start = `${year}-${String(m).padStart(2,'0')}-01`;
    const days = new Date(Date.UTC(Number(year), m, 0)).getUTCDate();
    end = `${year}-${String(m).padStart(2,'0')}-${days}`;
  }
  const dates = [...q.matchAll(/\b(\d{2})\/(\d{2})\/(\d{4})\b/g)].map(m => `${m[3]}-${m[2]}-${m[1]}`);
  if (dates[0]) { start = dates[0]; end = dates[1] ?? dates[0]; }
  let accounts = amostra.contas;
  if (/empresarial|business/.test(q)) accounts = accounts.filter(a => a.id === 'conta-4');
  else if (/poupanca|saving/.test(q)) accounts = accounts.filter(a => a.id === 'conta-2');
  else if (/corrente|checking/.test(q)) accounts = accounts.filter(a => a.id === 'conta-1');
  else if (/cartao|credit card/.test(q)) accounts = accounts.filter(a => a.id === 'conta-3');
  const accountId = q.match(/conta[ -]([1-4])\b/)?.[1];
  if (accountId) accounts = amostra.contas.filter(a => a.id === `conta-${accountId}`);
  let transactions = amostra.transacoes.filter(t => t.data >= start && t.data <= end && accounts.some(a => a.id === t.conta));
  const brl = /reais|\breal\b|\bbrl\b|r\$/.test(q);
  let kind: Answer['kind'] = 'unsupported';
  let text = 'Posso explicar apenas as contas, os saldos e as movimentações desta amostra. Não tenho acesso a dados ao vivo nem realizo operações bancárias. Experimente perguntar sobre saldos, últimas transações ou gastos por categoria.';
  const category = /alimentacao|comida|restaurante/.test(q) ? 'FOOD_AND_DRINK' : Object.keys(categories).find(key => q.includes((categories[key] ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')));
  if (/pagar|pagamento de boleto|transferir|contratar|investir|cotacao|previsao|amanha|recorrente|senha/.test(q)) {
    kind = 'unsupported';
  } else if (/saldo|limite|disponivel|divida/.test(q) || (brl && !/transac|gastei|gasto|resum|categoria/.test(q))) {
    kind = 'balances'; text = 'Aqui estão os seus saldos na data de referência. Dinheiro disponível, dívida e limite de crédito aparecem separados — não devem ser somados como patrimônio.';
  } else if (/contas/.test(q) && !/transac|moviment|resum|gasto/.test(q)) {
    kind = 'accounts'; text = 'Estas são as contas disponíveis na amostra. Todas têm o dólar americano (USD) como moeda original.';
  } else if (/resum|categoria|gastei|gasto|alimentacao|comida|moviment|transporte|viage/.test(q) || category) {
    kind = 'summary';
    if (category) transactions = transactions.filter(t => t.categoria === category);
    text = category ? `Vamos olhar seus gastos com ${(categories[category] ?? category).toLowerCase()}. O total considera somente saídas confirmadas de consumo.` : 'Aqui está um resumo das suas movimentações. Consumo não inclui pagamentos de dívidas nem transferências; entradas são apresentadas separadamente.';
  } else if (/transac|ultim|extrato/.test(q)) {
    kind = 'transactions'; text = /ultim|recent/.test(q) ? 'Estas são as cinco transações mais recentes da amostra, em ordem de data.' : 'Estas são as transações encontradas para o período e as contas solicitadas.';
  }
  if (/mes passado/.test(q) || (/\b20\d{2}\b/.test(q) && month < 0 && dates.length === 0 && year !== '2026') || /conta[ -][5-9]/.test(q)) {
    kind = 'unsupported'; text = 'Não encontrei esse recorte na amostra. Informe uma conta disponível ou um período com datas no formato DD/MM/AAAA. A amostra cobre apenas 18/09/2026 a 16/12/2026.';
  }
  const totals = summarize(transactions);
  const groups = Object.entries(transactions.filter(t => !t.pendente && isConsumption(t)).reduce<Record<string, number>>((acc,t) => {
    acc[t.categoria] = (acc[t.categoria] ?? 0) + t.valor; return acc;
  }, {})).map(([key,value]) => ({ name: categories[key] ?? key, value: Math.round(value*100)/100 })).sort((a,b) => b.value-a.value);
  const count = kind === 'balances' || kind === 'accounts' ? accounts.length : transactions.length;
  transactions = [...transactions].sort((a,b) => b.data.localeCompare(a.data));
  if (kind === 'transactions' && /ultim|recent/.test(q)) transactions = transactions.slice(0,5);
  if (!transactions.length && (kind === 'transactions' || kind === 'summary')) text = 'Nenhuma transação encontrada nesse recorte da amostra. Isso não significa que a conta não teve movimentações fora dos dados disponíveis.';
  return { kind, text, brl, start, end, count, accounts, transactions, groups, totals };
}
// Replace this read-only interface with calls to the future backend in Stage 2.
export const financeService = { answer: answerQuestion, accounts: () => amostra.contas };
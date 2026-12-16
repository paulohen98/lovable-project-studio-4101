import { describe, expect, it } from 'vitest';
import { amostra } from '../data/amostra';
import { answerQuestion, money, summarize, USD_BRL, isConsumption } from '../services/financeService';

describe('Regras financeiras da amostra de Paulo', () => {
  it('preserva exatamente quatro contas e 42 transações', () => {
    expect(amostra.contas).toHaveLength(4); expect(amostra.transacoes).toHaveLength(42);
  });
  it('mantém dólar original e converte pela taxa fixa escolhida', () => {
    expect(USD_BRL).toBe(5.40); expect(money(110, true)).toBe('US$ 110,00 · R$ 594,00');
  });
  it('informa campos ausentes, sem deduzir crédito livre', () => {
    expect(money(null)).toBe('Não informado');
    expect(answerQuestion('Consultar meus saldos').accounts.find(a => a.id === 'conta-3')?.disponivel).toBeNull();
  });
  it('classifica positivos como saída e negativos como entrada', () => {
    const totals = summarize(amostra.transacoes);
    expect(totals.incoming).toBe(1512.66); expect(totals.outgoing).toBe(12898.38);
  });
  it('exclui pagamentos de dívidas do consumo', () => {
    const totals = summarize(amostra.transacoes);
    expect(totals.consumption).toBe(6587.88); expect(totals.debt).toBe(6310.50);
  });
  it('exclui transferências do consumo', () => {
    expect(isConsumption({ data: '2026-12-10', descricao: 'Transfer test', valor: 20, conta: 'conta-1', categoria: 'TRANSFER_OUT', pendente: false })).toBe(false);
  });
  it('separa pendentes dos totais confirmados', () => {
    expect(summarize([{ data: '2026-12-10', descricao: 'Pending test', valor: 100, conta: 'conta-1', categoria: 'FOOD_AND_DRINK', pendente: true }])).toEqual({ incoming: 0, outgoing: 0, consumption: 0, debt: 0, pending: 100 });
  });
  it('calcula alimentação diretamente nos registros fornecidos', () => {
    const a = answerQuestion('Quanto gastei com alimentação?');
    expect(a.totals.consumption).toBe(1548.99); expect(a.count).toBe(9);
  });
  it('filtra mês e conta sem inventar registros', () => {
    const a = answerQuestion('Quanto gastei com alimentação em dezembro na conta corrente?');
    expect(a.count).toBe(2); expect(a.totals.consumption).toBe(16.33);
  });
  it('filtra intervalo explícito', () => {
    const a = answerQuestion('Ver transações de 07/12/2026 a 10/12/2026');
    expect(a.transactions).toHaveLength(6); expect(a.start).toBe('2026-12-07');
  });
  it('mostra cinco mais recentes preservando descrições', () => {
    const a = answerQuestion('Ver minhas últimas transações');
    expect(a.transactions).toHaveLength(5); expect(a.transactions[0]?.descricao).toBe('CREDIT CARD 3333 PAYMENT *//'); expect(a.count).toBe(42);
  });
  it('retorna vazio para cartão empresarial', () => {
    expect(answerQuestion('Ver transações do cartão empresarial').transactions).toHaveLength(0);
  });
  it('não ativa conversão sem pedido', () => {
    expect(answerQuestion('Consultar meus saldos').brl).toBe(false);
    expect(answerQuestion('Mostrar meus saldos em reais').brl).toBe(true);
  });
  it('recusa operações bancárias e perguntas não suportadas', () => {
    expect(answerQuestion('Transferir 100 reais').kind).toBe('unsupported');
    expect(answerQuestion('Qual a previsão de gastos amanhã?').kind).toBe('unsupported');
  });
  it('informa período e quantidade em resumo', () => {
    const a = answerQuestion('Resumir minhas movimentações');
    expect(a.count).toBe(42); expect(a.start).toBe('2026-09-18'); expect(a.end).toBe('2026-12-16');
  });
});
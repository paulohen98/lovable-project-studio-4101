import { createFileRoute, useHydrated } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, ArrowDownLeft, Wallet, CreditCard, ListFilter, ChartNoAxesCombined, Utensils, Coins, Plus, MessageSquare, ShieldCheck, ChevronRight, PanelLeftClose, Menu, X, Sparkles, Info, CircleHelp, Landmark, Check } from 'lucide-react';
import { financeService, money, dateLabel, categories, CONVERSION_NOTE, type Answer } from '../services/financeService';
import { amostra } from '../data/amostra';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Banco Mirante · Converse com a Mia' },
    { name: 'description', content: 'Entenda suas finanças com a Mia. Demonstração educacional com dados fictícios da Plaid Sandbox.' },
    { property: 'og:title', content: 'Banco Mirante · Converse com a Mia' },
    { property: 'og:description', content: 'Um jeito simples de entender suas finanças. Demonstração educacional, sem operações bancárias.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }), component: Index,
});
const suggestions = [
  { icon: Landmark, title: 'Minhas contas', detail: 'Conheça suas contas e moedas', question: 'Mostrar minhas contas' },
  { icon: Wallet, title: 'Consultar saldos', detail: 'Veja o que está disponível', question: 'Consultar meus saldos' },
  { icon: ListFilter, title: 'Últimas transações', detail: 'Acompanhe suas movimentações', question: 'Ver minhas últimas transações' },
  { icon: Utensils, title: 'Gastos com alimentação', detail: 'Entenda seus gastos por categoria', question: 'Quanto gastei com alimentação?' },
  { icon: ChartNoAxesCombined, title: 'Resumo financeiro', detail: 'Uma visão clara do seu período', question: 'Resumir minhas movimentações' },
  { icon: Coins, title: 'Saldos em reais', detail: 'Explore a conversão ilustrativa', question: 'Mostrar meus saldos em reais' },
];
type Message = { id: number; question: string; answer: Answer | null; error: boolean };
type Conversation = { id: number; title: string; messages: Message[] };
function Brand({ small = false }: { small?: boolean }) { return <span className={`brand-mark ${small ? 'small' : ''}`} aria-hidden="true">M<span /></span>; }

function AnswerView({ answer, onConvert }: { answer: Answer; onConvert: () => void }) {
  const converted = answer.brl;
  const a = answer;
  return <div className="answer-content">
    <p>{a.text}</p>
    {(a.kind === 'accounts' || a.kind === 'balances') && <div className="account-grid">
      {a.accounts.map(account => {
        const credit = account.tipo.includes('Cartão');
        return <div className="account-card" key={account.id}>
          <div className="account-top"><span className="account-icon">{credit ? <CreditCard size={18} /> : <Landmark size={18} />}</span><span className="currency-tag">USD</span></div>
          <h3>{account.nome}</h3><p className="account-type">{account.tipo}</p>
          {a.kind === 'balances' && <dl>
            <div><dt>{credit ? 'Saldo atual · dívida' : 'Saldo atual'}</dt><dd>{money(account.saldo_atual, converted)}</dd></div>
            <div><dt>{credit ? 'Crédito livre' : 'Dinheiro disponível'}</dt><dd>{money(account.disponivel, converted)}</dd></div>
            {credit && <div><dt>Limite de crédito</dt><dd>{money(account.limite, converted)}</dd></div>}
          </dl>}
        </div>;
      })}
    </div>}
    {a.kind === 'transactions' && a.transactions.length > 0 && <div className="transactions">
      <div className="table-heading"><span>Transação / conta</span><span>Valor em USD</span></div>
      {a.transactions.map((t,i) => <div className="transaction" key={`${t.data}-${i}`}>
        <span className={`transaction-icon ${t.valor < 0 ? 'incoming' : ''}`}>{t.valor < 0 ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}</span>
        <div className="transaction-name"><strong>{t.descricao}</strong><small>{dateLabel(t.data)} · {amostra.contas.find(c => c.id === t.conta)?.nome} · {categories[t.categoria] ?? t.categoria}{t.pendente ? ' · Pendente' : ' · Confirmada'}</small></div>
        <div className={t.valor < 0 ? 'amount incoming-text' : 'amount'}><strong>{t.valor < 0 ? '+' : '−'} {money(Math.abs(t.valor), converted)}</strong><small>{t.valor < 0 ? 'Entrada' : 'Saída'}</small></div>
      </div>)}
      <p className="result-caption">Exibindo {a.transactions.length} de {a.count} registros analisados.</p>
    </div>}
    {a.kind === 'summary' && a.transactions.length > 0 && <>
      <div className="totals-grid"><div><span>Consumo confirmado</span><strong>{money(a.totals.consumption, converted)}</strong></div><div><span>Entradas confirmadas</span><strong>{money(a.totals.incoming, converted)}</strong></div></div>
      <div className="category-chart">{a.groups.map(g => <div className="category-row" key={g.name}><div><span>{g.name}</span><strong>{money(g.value, converted)}</strong></div><div className="bar-track"><div style={{ width: `${a.totals.consumption ? g.value/a.totals.consumption*100 : 0}%` }} /></div></div>)}</div>
      <p className="summary-note">Saídas confirmadas: {money(a.totals.outgoing, converted)} · Pagamentos de dívidas: {money(a.totals.debt, converted)} (fora do consumo). Pendentes: {money(a.totals.pending, converted)} (fora dos totais confirmados).</p>
    </>}
    {a.kind !== 'unsupported' && <div className="answer-foot"><span>{a.kind === 'balances' || a.kind === 'accounts' ? `Referência: 16/12/2026 · ${a.count} contas analisadas` : `${dateLabel(a.start)} a ${dateLabel(a.end)} · ${a.count} registros analisados`}</span>{!converted && a.kind !== 'accounts' && <button onClick={onConvert}><Coins size={14}/>Ver em reais</button>}</div>}
    {converted && a.kind !== 'unsupported' && <p className="conversion-note"><Info size={14} />{CONVERSION_NOTE}</p>}
  </div>;
}

function Index() {
  const hydrated = useHydrated();
  const [conversations, setConversations] = useState<Conversation[]>([{ id: 1, title: 'Nova conversa', messages: [] }]);
  const [active, setActive] = useState(1);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebar, setSidebar] = useState(false);
  const [info, setInfo] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const current = conversations.find(c => c.id === active) ?? conversations[0];
  const messages = current?.messages ?? [];
  useEffect(() => { if (messages.length) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, loading]);
  async function send(question: string) {
    const text = question.trim();
    if (!text || loading) return;
    const id = Date.now();
    const conversationId = active;
    setDraft(''); setLoading(true);
    setConversations(prev => prev.map(c => c.id === conversationId ? { ...c, title: c.messages.length ? c.title : text, messages: [...c.messages, { id, question: text, answer: null, error: false }] } : c));
    try {
      await new Promise(resolve => setTimeout(resolve, 450));
      const answer = financeService.answer(text);
      setConversations(prev => prev.map(c => c.id === conversationId ? { ...c, messages: c.messages.map(m => m.id === id ? { ...m, answer } : m) } : c));
    } catch {
      setConversations(prev => prev.map(c => c.id === conversationId ? { ...c, messages: c.messages.map(m => m.id === id ? { ...m, error: true } : m) } : c));
    } finally { setLoading(false); }
  }
  function newConversation() {
    if (loading) return;
    if (!messages.length) { setSidebar(false); return; }
    const id = Date.now(); setConversations(prev => [{ id, title: 'Nova conversa', messages: [] }, ...prev]); setActive(id); setDraft(''); setSidebar(false);
  }
  return <div className="app-shell">
    {sidebar && <button className="mobile-scrim" aria-label="Fechar menu" onClick={() => setSidebar(false)} />}
    <aside className={`sidebar ${sidebar ? 'is-open' : ''}`}>
      <div className="sidebar-brand"><Brand /><div><strong>mirante<span>.</span></strong><small>SEU BANCO, MAIS CLARO</small></div><button className="sidebar-close" aria-label="Fechar painel" onClick={() => setSidebar(false)}><PanelLeftClose size={18}/></button></div>
      <button className="new-chat" aria-label="Nova conversa" onClick={newConversation} disabled={loading}><Plus size={19}/>Nova conversa<span aria-hidden="true">+</span></button>
      <div className="sidebar-section-label">SUAS CONVERSAS <MessageSquare size={13}/></div>
      <nav aria-label="Histórico de conversas">{conversations.map(c => <button key={c.id} className={`history-item ${active === c.id ? 'active' : ''}`} disabled={loading} onClick={() => { setActive(c.id); setSidebar(false); setDraft(''); }}><MessageSquare size={16}/><span>{c.title}</span>{active === c.id && <ChevronRight size={14}/>}</button>)}</nav>
      <p className="history-note">Histórico disponível nesta sessão.<br/>Ao recarregar, as conversas são apagadas.</p>
      <div className="sidebar-bottom"><div className="educational-card"><span className="education-icon"><ShieldCheck size={20}/></span><h3>Um espaço para aprender</h3><p>Explore suas finanças com dados fictícios, sem movimentar dinheiro de verdade.</p><button onClick={() => setInfo(true)}>Sobre a demonstração <ArrowUpRight size={14}/></button></div><div className="profile"><span>P</span><div><strong>Paulo</strong><small>Projeto educacional · DIO</small></div><ShieldCheck size={17}/></div></div>
    </aside>
    <main className="main-panel">
      <header className="app-header"><div className="header-identity"><button className="mobile-menu" aria-label="Abrir menu" onClick={() => setSidebar(true)}><Menu size={21}/></button><div><strong>Converse com a Mia</strong><span><i/>Assistente financeira · Modo local</span></div></div><div className="header-actions"><span className="demo-badge"><ShieldCheck size={14}/><span>Demonstração · Dados fictícios</span></span><button className="help-button" aria-label="Sobre a demonstração" onClick={() => setInfo(true)}><CircleHelp size={19}/></button></div></header>
      <div className="reference-line"><span><span className="reference-dot"/>Plaid Sandbox</span><span>Dados de referência: <strong>16/12/2026</strong></span></div>
      <section className={`conversation-area ${messages.length ? 'has-messages' : ''}`} aria-label="Conversa com a Mia">
        {!messages.length ? <div className="welcome">
          <div className="mia-emblem"><Brand /><span><Sparkles size={15}/></span></div>
          <div className="welcome-eyebrow">MAIS CLAREZA, MENOS COMPLICAÇÃO</div>
          <h1>Suas finanças.<br/><span>Uma boa conversa.</span></h1>
          <p className="welcome-greeting">Olá! Sou a <strong>Mia</strong>, assistente do Banco Mirante.<br/>O que você quer entender sobre suas finanças?</p>
          <div className="suggestion-label">Por onde vamos começar?</div>
          <div className="suggestion-grid">{suggestions.map(s => <button key={s.title} onClick={() => send(s.question)} aria-label={s.question} disabled={!hydrated || loading}><span className="suggestion-icon"><s.icon size={20}/></span><span><strong>{s.title}</strong><small>{s.detail}</small></span><ArrowUpRight size={15} className="suggestion-arrow"/></button>)}</div>
          <div className="sample-info"><div><span className="sample-icon"><Landmark size={19}/></span><span><strong>Uma amostra, muitas descobertas</strong><small>4 contas · 42 transações · 18/09 a 16/12/2026</small></span></div><span className="sample-pill">Plaid Sandbox</span></div>
          <p className="local-note"><ShieldCheck size={13}/>Respostas geradas localmente, apenas com os dados da amostra.</p>
        </div> : <div className="message-list" role="log" aria-live="polite">
          <div className="chat-intro"><span className="mini-mia"><Sparkles size={16}/></span><p>Olá! Sou a Mia, assistente do Banco Mirante. O que você quer entender sobre suas finanças?</p></div>
          {messages.map(m => <div key={m.id} className="message-pair"><div className="user-message">{m.question}</div><div className="assistant-message"><span className="mini-mia"><Sparkles size={16}/></span><div className="assistant-body"><div className="assistant-label">Mia <span>ASSISTENTE MIRANTE</span></div>{m.answer ? <AnswerView answer={m.answer} onConvert={() => setConversations(prev => prev.map(c => c.id === active ? { ...c, messages: c.messages.map(item => item.id === m.id && item.answer ? { ...item, answer: { ...item.answer, brl: true } } : item) } : c))}/> : m.error ? <div role="alert">Não consegui preparar a resposta. Sua pergunta foi preservada. <button onClick={() => send(m.question)}>Tentar novamente</button></div> : <div className="thinking" role="status"><span/><span/><span/>Analisando a amostra…</div>}</div></div></div>)}
          {!loading && <div className="followup-chips">{suggestions.slice(0,3).map(s => <button key={s.title} onClick={() => send(s.question)}>{s.title}<ArrowUpRight size={13}/></button>)}</div>}
          <div ref={endRef}/>
        </div>}
      </section>
      <div className="composer-area"><div className="composer-inner"><form onSubmit={e => { e.preventDefault(); send(draft); }} className="composer"><textarea aria-label="Mensagem para a Mia" placeholder="Pergunte à Mia sobre suas finanças…" value={draft} rows={1} maxLength={2000} disabled={loading || !hydrated} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(draft); } }}/><button type="submit" aria-label="Enviar mensagem" disabled={!draft.trim() || loading || !hydrated}><ArrowUp size={21}/></button></form><div className="composer-caption"><span><ShieldCheck size={12}/>Seus dados são fictícios. Suas descobertas, não.</span><span>Enter envia · Shift + Enter quebra a linha</span></div></div><footer>Projeto educacional de Paulo <span>·</span> Dados fictícios da Plaid Sandbox <span>·</span> Não é um banco real</footer></div>
    </main>
    {info && <div className="modal-overlay" onClick={() => setInfo(false)}><section className="info-modal" role="dialog" aria-modal="true" aria-labelledby="info-title" onClick={e => e.stopPropagation()}><button className="modal-close" aria-label="Fechar informações" onClick={() => setInfo(false)}><X size={20}/></button><span className="info-symbol"><ShieldCheck size={27}/></span><h2 id="info-title">Transparência em primeiro lugar.</h2><p>Banco Mirante é uma demonstração educacional de Paulo para o desafio da DIO. Não é um banco real.</p><div className="info-detail"><Check size={18}/><p><strong>Etapa 1 · Demonstração local</strong><br/>4 contas e 42 transações fictícias da Plaid Sandbox. Referência: 16/12/2026. A amostra não é a consulta completa de 14 contas e 48 transações.</p></div><div className="info-detail"><Info size={18}/><p><strong>Sem conexão com APIs ou IA externa</strong><br/>Mia interpreta perguntas por regras locais. Pluggy foi fonte de documentação; Plaid forneceu os dados. Os MCPs locais não estão conectados aqui.</p></div><div className="info-detail"><ShieldCheck size={18}/><p><strong>Etapa 2 · Integração futura</strong><br/>Depende de um serviço próprio de consulta à Plaid Sandbox, com credenciais protegidas. Não ativada nesta versão. Somente leitura, sem pagamentos ou transferências.</p></div><p className="info-session">O histórico dura apenas nesta sessão e não é salvo após recarregar. Não envie informações pessoais ou credenciais.</p><button className="modal-done" onClick={() => setInfo(false)}>Entendi, vamos conversar <ArrowUpRight size={16}/></button></section></div>}
  </div>;
}

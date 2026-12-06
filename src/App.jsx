import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { ArrowDownLeft, ArrowUpRight, BarChart3, Bell, CalendarDays, Check, ChevronLeft, ChevronRight, CircleDollarSign, Download, FileJson, Home, Lightbulb, ListPlus, MoreHorizontal, Plus, RotateCcw, Settings, Sparkles, Target, Trash2, TrendingDown, TrendingUp, Upload, Wallet, X } from 'lucide-react';

const CATS = ['Alimentação','Moradia/Contas','Transporte','Lazer','Saúde','Assinaturas','Outros'];
const COLORS = { 'Alimentação':'#f59e0b','Moradia/Contas':'#8b5cf6','Transporte':'#38bdf8','Lazer':'#ec4899','Saúde':'#22c55e','Assinaturas':'#6366f1','Outros':'#94a3b8' };
const KEY = 'fincoach-data-v1';
const THEME_KEY = 'fincoach-theme-v1';
const EMPTY_START_KEY = 'fincoach-empty-start-v1';
const VISITOR_DATA_KEY = 'fincoach-visitor-data-v2';
const USER_DATA_PREFIX = 'fincoach-user-data-v2:';
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;
const money = n => (n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const iso = d => new Date(d).toISOString().slice(0,10);
const fmtDate = d => new Date(`${d}T12:00:00`).toLocaleDateString('pt-BR');
const monthKey = d => d.slice(0,7);
const monthLabel = key => new Date(`${key}-15T12:00:00`).toLocaleDateString('pt-BR',{month:'long',year:'numeric'}).replace(/^./,m=>m.toUpperCase());
const uid = () => Math.random().toString(36).slice(2,10);

function sampleData(){
  const now = new Date(); const y = now.getFullYear(); const m = String(now.getMonth()+1).padStart(2,'0');
  const mk = `${y}-${m}`; const day = n => `${mk}-${String(n).padStart(2,'0')}`;
  return [
    {id:uid(),type:'entrada',description:'Salário',amount:6200,date:day(5),status:'pago',category:'Outros'},
    {id:uid(),type:'entrada',description:'Freelance de design',amount:1200,date:day(22),status:'pendente',category:'Outros'},
    {id:uid(),type:'saida',description:'Aluguel',amount:1850,date:day(6),status:'pago',category:'Moradia/Contas'},
    {id:uid(),type:'saida',description:'Mercado do mês',amount:620,date:day(8),status:'pago',category:'Alimentação'},
    {id:uid(),type:'saida',description:'Netflix + Spotify',amount:89.9,date:day(10),status:'pago',category:'Assinaturas'},
    {id:uid(),type:'saida',description:'Uber e transporte',amount:280,date:day(14),status:'pago',category:'Transporte'},
    {id:uid(),type:'saida',description:'Jantar com amigos',amount:240,date:day(19),status:'pendente',category:'Lazer'},
    {id:uid(),type:'saida',description:'Plano de saúde',amount:390,date:day(20),status:'pendente',category:'Saúde'},
    {id:uid(),type:'saida',description:'Curso online (1/3)',amount:210,date:day(27),status:'pendente',category:'Outros'},
    {id:uid(),type:'saida',description:'Curso online (2/3)',amount:210,date:`${y}-${String(now.getMonth()+2).padStart(2,'0')}-27`,status:'pendente',category:'Outros'},
    {id:uid(),type:'saida',description:'Curso online (3/3)',amount:210,date:`${y}-${String(now.getMonth()+3).padStart(2,'0')}-27`,status:'pendente',category:'Outros'}
  ];
}

function emptyPayload(){ return {transactions:[],goal:{name:'Reserva de emergência',target:'5000',months:'6'},theme:'dark'}; }
function loadPayload(key){ try { const raw=localStorage.getItem(key); return raw?JSON.parse(raw):emptyPayload(); } catch { return emptyPayload(); } }
function userDataKey(userId){ return `${USER_DATA_PREFIX}${userId}`; }
function loadInitial(){
  try {
    if(!localStorage.getItem(EMPTY_START_KEY)){
      localStorage.removeItem(KEY);
      localStorage.setItem(EMPTY_START_KEY,'done');
      localStorage.setItem(VISITOR_DATA_KEY,JSON.stringify(emptyPayload()));
      return emptyPayload().transactions;
    }
    const payload=loadPayload(VISITOR_DATA_KEY);
    if(!localStorage.getItem(VISITOR_DATA_KEY)){ const legacy=localStorage.getItem(KEY); if(legacy){payload.transactions=JSON.parse(legacy);} }
    return payload.transactions;
  } catch { return []; }
}

function AuthScreen({onLocal}){
  const [mode,setMode]=useState('login'); const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [name,setName]=useState(''); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  async function submit(e){e.preventDefault();setError('');if(!supabase){setError('Configure o Supabase para ativar o login. Você pode continuar no modo local.');return}setBusy(true);const result=mode==='login'?await supabase.auth.signInWithPassword({email,password}):await supabase.auth.signUp({email,password,options:{data:{name}}});setBusy(false);if(result.error)setError(result.error.message);}
  async function google(){if(!supabase){setError('Configure o Supabase para ativar o login Google.');return}await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:window.location.origin}})}
  return <div className="auth-shell"><div className="auth-glow"/><div className="auth-brand"><div className="brand-mark"><TrendingUp size={19}/></div><strong>FinCoach</strong><span>clareza para decidir melhor</span></div><div className="auth-card"><span className="eyebrow">{mode==='login'?'Bem-vindo de volta':'Comece sua jornada'}</span><h1>{mode==='login'?'Seu dinheiro, no controle.':'Crie seu espaço financeiro.'}</h1><p className="auth-sub">Sincronize seus dados entre dispositivos ou experimente sem criar uma conta.</p><form onSubmit={submit}>{mode==='signup'&&<label>Seu nome<input value={name} onChange={e=>setName(e.target.value)} placeholder="Como podemos te chamar?"/></label>}<label>E-mail<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="voce@email.com"/></label><label>Senha<input type="password" required minLength="6" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mínimo de 6 caracteres"/></label>{error&&<div className="auth-error">{error}</div>}<button className="primary auth-submit" disabled={busy}>{busy?'Aguarde...':mode==='login'?'Entrar':'Criar conta'}</button></form><div className="auth-divider"><span>ou</span></div><button className="google-button" onClick={google}><span>G</span> Entrar com Google</button><button className="local-link" onClick={onLocal}>Continuar sem conta (Modo Local)</button><button className="switch-auth" onClick={()=>{setMode(mode==='login'?'signup':'login');setError('')}}>{mode==='login'?'Ainda não tenho conta':'Já tenho uma conta'}</button></div><span className="auth-foot">Seus dados são privados e protegidos.</span></div>
}

function App(){
  const visitorInitial=loadPayload(VISITOR_DATA_KEY);
  const [session,setSession]=useState(null); const [localMode,setLocalMode]=useState(false); const [authChecked,setAuthChecked]=useState(!supabase); const [theme,setTheme]=useState(()=>visitorInitial.theme||localStorage.getItem(THEME_KEY)||'dark');
  const [transactions,setTransactions] = useState(loadInitial);
  const [tab,setTab] = useState('overview');
  const [month,setMonth] = useState(monthKey(iso(new Date())));
  const [filter,setFilter] = useState('todas');
  const [modal,setModal] = useState(false);
  const [editing,setEditing] = useState(null);
  const [toast,setToast] = useState('');
  const [goal,setGoal] = useState(visitorInitial.goal||emptyPayload().goal);
  const [form,setForm] = useState({type:'saida',description:'',amount:'',date:iso(new Date()),status:'pendente',category:'Alimentação',repeat:'unica',installments:'3'});
  const visitorPayloadRef = useRef(loadPayload(VISITOR_DATA_KEY));
  const [cloudReady,setCloudReady] = useState(false);
  const [syncStatus,setSyncStatus] = useState(supabase?'syncing':'local');
  const previousSessionRef = useRef(null);
  const suppressVisitorSaveRef = useRef(false);
  useEffect(()=>{
    const payload={transactions,goal,theme};
    if(!session && !suppressVisitorSaveRef.current) {
      localStorage.setItem(VISITOR_DATA_KEY,JSON.stringify(payload));
      visitorPayloadRef.current=payload;
    }
    if(!session) suppressVisitorSaveRef.current=false;
  },[transactions,goal,theme,session,cloudReady]);
  useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem(THEME_KEY,theme)},[theme]);
  useEffect(()=>{if(!supabase)return;supabase.auth.getSession().then(({data})=>{setSession(data.session);setAuthChecked(true)});const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{setSession(next);setAuthChecked(true)});return()=>subscription.unsubscribe()},[]);
  useEffect(()=>{
    if(!session||!supabase)return;
    let cancelled=false;
    setCloudReady(false);setSyncStatus('syncing');
    const channel=supabase.channel(`fincoach-sync-${session.user.id}`).on('postgres_changes',{event:'*',schema:'public',table:'fincoach_data',filter:`user_id=eq.${session.user.id}`},({new:row})=>{
      if(row?.payload){
        if(row.payload.transactions)setTransactions(row.payload.transactions);
        if(row.payload.goal)setGoal(row.payload.goal);
        if(row.payload.theme)setTheme(row.payload.theme);
      }
    }).subscribe();
    (async()=>{
      const {data}=await supabase.from('fincoach_data').select('payload').eq('user_id',session.user.id).maybeSingle();
      if(cancelled)return;
      const remote=data?.payload||{};
      const visitor=previousSessionRef.current?emptyPayload():visitorPayloadRef.current;
      const visitorHasChanges=(visitor.transactions?.length||0)>0||JSON.stringify(visitor.goal)!==JSON.stringify(emptyPayload().goal)||visitor.theme!=='dark';
      const mergedTransactions=[...(remote.transactions||[]),...(visitor.transactions||[])].filter((item,index,array)=>array.findIndex(other=>other.id===item.id)===index);
      const merged={transactions:mergedTransactions,goal:visitorHasChanges?visitor.goal:(remote.goal||goal),theme:visitorHasChanges?visitor.theme:(remote.theme||theme)};
      const {error}=await supabase.from('fincoach_data').upsert({user_id:session.user.id,payload:merged,updated_at:new Date().toISOString()});
      if(error){setSyncStatus('error');setToast('Não foi possível sincronizar os dados');return;}
      if(visitorHasChanges){localStorage.removeItem(VISITOR_DATA_KEY);visitorPayloadRef.current=emptyPayload();}
      setTransactions(merged.transactions);setGoal(merged.goal);setTheme(merged.theme);setCloudReady(true);previousSessionRef.current=session;
    })();
    return()=>{cancelled=true;supabase.removeChannel(channel)};
  },[session]);
  useEffect(()=>{if(!session||!supabase||!cloudReady)return;setSyncStatus('syncing');const timer=setTimeout(async()=>{const {error}=await supabase.from('fincoach_data').upsert({user_id:session.user.id,payload:{transactions,goal,theme},updated_at:new Date().toISOString()});setSyncStatus(error?'error':'synced')},80);return()=>clearTimeout(timer)},[transactions,goal,theme,session,cloudReady]);
  useEffect(()=>{ if(toast){const t=setTimeout(()=>setToast(''),2600); return ()=>clearTimeout(t);} },[toast]);
  const inMonth = useMemo(()=>transactions.filter(t=>monthKey(t.date)===month),[transactions,month]);
  const projections = useMemo(()=>{ const start=new Date(`${month}-15T12:00:00`); return Array.from({length:6},(_,i)=>{const d=new Date(start); d.setMonth(d.getMonth()+i); const key=monthKey(iso(d)); const arr=transactions.filter(t=>monthKey(t.date)===key); return {key,label:new Date(`${key}-15T12:00:00`).toLocaleDateString('pt-BR',{month:'short'}).replace('.',''), income:arr.filter(t=>t.type==='entrada').reduce((s,t)=>s+t.amount,0), expense:arr.filter(t=>t.type==='saida').reduce((s,t)=>s+t.amount,0)}; });},[transactions,month]);
  if(!authChecked)return <div className="auth-loading">Carregando seu espaço seguro...</div>;
  if(!session&&!localMode)return <AuthScreen onLocal={()=>setLocalMode(true)}/>;
  if(session&&!cloudReady)return <div className="auth-loading"><CloudSyncIcon status={syncStatus}/><span>Sincronizando seus dados na nuvem...</span></div>;
  const income = inMonth.filter(t=>t.type==='entrada').reduce((s,t)=>s+t.amount,0);
  const expense = inMonth.filter(t=>t.type==='saida').reduce((s,t)=>s+t.amount,0);
  const received = inMonth.filter(t=>t.type==='entrada'&&t.status==='pago').reduce((s,t)=>s+t.amount,0);
  const pendingIncome = inMonth.filter(t=>t.type==='entrada'&&t.status==='pendente').reduce((s,t)=>s+t.amount,0);
  const catTotals = CATS.map(c=>({name:c,value:inMonth.filter(t=>t.type==='saida'&&t.category===c).reduce((s,t)=>s+t.amount,0),color:COLORS[c]})).filter(x=>x.value>0).sort((a,b)=>b.value-a.value);
  const budgetPct = income?Math.round(expense/income*100):0;
  const filtered = transactions.filter(t=>monthKey(t.date)===month && (filter==='todas'||(filter==='entradas'&&t.type==='entrada')||(filter==='saidas'&&t.type==='saida')||(filter==='pendentes'&&t.status==='pendente'))).sort((a,b)=>b.date.localeCompare(a.date));

  const nonEssential = ['Lazer','Alimentação','Assinaturas','Outros'].map(c=>({category:c,value:inMonth.filter(t=>t.type==='saida'&&t.category===c).reduce((s,t)=>s+t.amount,0)})).sort((a,b)=>b.value-a.value).filter(x=>x.value>0).slice(0,2);
  const needs = inMonth.filter(t=>t.type==='saida'&&['Moradia/Contas','Alimentação','Transporte','Saúde'].includes(t.category)).reduce((s,t)=>s+t.amount,0);
  const wants = inMonth.filter(t=>t.type==='saida'&&['Lazer','Assinaturas'].includes(t.category)).reduce((s,t)=>s+t.amount,0);
  const goalMonthly = Number(goal.target||0)/Math.max(Number(goal.months||1),1); const avgSurplus=projections.reduce((s,p)=>s+p.income-p.expense,0)/6; const gap=Math.max(0,goalMonthly-avgSurplus);

  function changeMonth(delta){const d=new Date(`${month}-15T12:00:00`);d.setMonth(d.getMonth()+delta);setMonth(monthKey(iso(d)));}
  function submit(e){e.preventDefault(); const amount=Number(String(form.amount).replace(',','.')); if(!form.description||!amount)return;
    if(editing){
      const current=transactions.find(t=>t.id===editing); const updateFuture=current?.seriesId&&current.repeat!=='unica'&&window.confirm('Alterar apenas este mês ou este e os próximos meses?\n\nOK = este e os próximos meses\nCancelar = apenas este mês');
      setTransactions(list=>list.map(item=>item.id===editing||(updateFuture&&item.seriesId===current.seriesId&&item.date>=current.date)?{...item,type:form.type,description:form.description,amount,date:form.date,status:form.status,category:form.category}:item));
      setModal(false);setEditing(null);setToast(updateFuture?'Série atualizada com sucesso':'Lançamento atualizado com sucesso');return;
    }
    const seriesId=form.repeat==='unica'?null:uid(); const base={type:form.type,description:form.description,amount,date:form.date,status:form.status,category:form.category,seriesId,repeat:form.repeat}; let next=[];
    if(form.repeat==='fixa'){for(let i=0;i<12;i++){const d=new Date(`${form.date}T12:00:00`);d.setMonth(d.getMonth()+i);next.push({...base,id:uid(),date:iso(d)});}}
    else if(form.repeat==='parcelada'){const n=Math.max(2,Number(form.installments)||2);for(let i=0;i<n;i++){const d=new Date(`${form.date}T12:00:00`);d.setMonth(d.getMonth()+i);next.push({...base,id:uid(),amount:amount/n,description:`${form.description} (${i+1}/${n})`,date:iso(d)});}}
    else next=[{...base,id:uid()}]; setTransactions(t=>[...t,...next]); setModal(false); setForm(f=>({...f,description:'',amount:''})); setToast('Lançamento salvo com sucesso');
  }
  function toggle(id){setTransactions(ts=>ts.map(t=>t.id===id?{...t,status:t.status==='pago'?'pendente':'pago'}:t));}
  function remove(id){setTransactions(ts=>ts.filter(t=>t.id!==id));setToast('Lançamento removido');}
  function reset(){setTransactions([]);setToast('Tudo limpo. Você pode começar do zero.');}
  function examples(){setTransactions(sampleData());setToast('Dados de exemplo carregados');}
  function exportData(){const blob=new Blob([JSON.stringify({version:1,transactions},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='fincoach-backup.json';a.click();URL.revokeObjectURL(a.href);}
  function importData(e){const file=e.target.files?.[0];if(!file)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);setTransactions(d.transactions||[]);setToast('Backup importado');}catch{setToast('Arquivo inválido')}};r.readAsText(file);}
  return <div className="app-shell">
    <header className="topbar"><div className="brand"><div className="brand-mark"><TrendingUp size={17}/></div><div><strong>FinCoach</strong><span>{session?.user?.email||'modo local'}</span></div></div><div className="top-actions"><CloudSyncIcon status={syncStatus}/><button className="icon-button"><Bell size={18}/><i/></button><button className="icon-button" onClick={()=>setTab('settings')}><Settings size={18}/></button></div></header>
    <main className="content">
      {tab==='overview'&&<Overview month={month} changeMonth={changeMonth} income={income} expense={expense} received={received} pendingIncome={pendingIncome} budgetPct={budgetPct} catTotals={catTotals} transactions={inMonth} go={setTab} toggle={toggle}/>} 
      {tab==='transactions'&&<Transactions filtered={filtered} filter={filter} setFilter={setFilter} toggle={toggle} remove={remove} setModal={(value)=>{setEditing(null);setModal(value)}} onEdit={(transaction)=>{setEditing(transaction.id);setForm({type:transaction.type,description:transaction.description,amount:String(transaction.amount),date:transaction.date,status:transaction.status,category:transaction.category,repeat:'unica',installments:'3'});setModal(true)}} />}
      {tab==='future'&&<Future projections={projections} transactions={transactions} month={month} toggle={toggle}/>}
      {tab==='coach'&&<Coach nonEssential={nonEssential} needs={needs} wants={wants} income={income} goal={goal} setGoal={setGoal} goalMonthly={goalMonthly} avgSurplus={avgSurplus} gap={gap}/>} 
    </main>
    <nav className="tabbar">{[['overview',Home,'Início'],['transactions',ListPlus,'Extrato'],['future',BarChart3,'Futuro'],['coach',Sparkles,'Coach']].map(([id,Icon,label])=><button key={id} className={tab===id?'active':''} onClick={()=>setTab(id)}><Icon size={21}/><span>{label}</span></button>)}</nav>
    <button className="fab" onClick={()=>setModal(true)}><Plus size={25}/></button>
    {tab==='settings'&&<SettingsPanel onClose={()=>setTab('overview')} exportData={exportData} importData={importData} reset={reset} examples={examples} theme={theme} setTheme={setTheme} user={session?.user} logout={async()=>{suppressVisitorSaveRef.current=true;previousSessionRef.current=null;if(supabase)await supabase.auth.signOut();setSession(null);setLocalMode(false);setCloudReady(false);setTransactions([]);setGoal(emptyPayload().goal);setTab('overview')}} switchAccount={async()=>{suppressVisitorSaveRef.current=true;previousSessionRef.current=null;if(supabase)await supabase.auth.signOut();setSession(null);setLocalMode(false);setCloudReady(false);setTransactions([]);setGoal(emptyPayload().goal);setTab('overview')}}/>}
    {modal&&<Modal form={form} setForm={setForm} editing={editing} onClose={()=>{setModal(false);setEditing(null)}} submit={submit}/>}
    {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
  </div>
}

function SectionTitle({eyebrow,title,action}){return <div className="section-title"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1></div>{action}</div>}
function Overview({month,changeMonth,income,expense,received,pendingIncome,budgetPct,catTotals,transactions,go,toggle}){return <>
  <SectionTitle eyebrow="Visão geral" title="Seu mês, em foco." action={<button className="month-picker"><ChevronLeft size={16} onClick={()=>changeMonth(-1)}/><span>{monthLabel(month)}</span><ChevronRight size={16} onClick={()=>changeMonth(1)}/></button>}/>
  <section className="hero-card"><div className="hero-orb"/><span className="card-label">Saldo previsto do mês</span><strong className="hero-value">{money(income-expense)}</strong><div className="hero-meta"><span><ArrowUpRight size={15}/> {money(income)} entradas</span><span><ArrowDownLeft size={15}/> {money(expense)} saídas</span></div></section>
  <div className="stat-grid"><Stat icon={Wallet} label="Em caixa" value={money(received)} tint="green"/><Stat icon={CalendarDays} label="A receber" value={money(pendingIncome)} tint="purple"/><Stat icon={TrendingDown} label="Total gasto" value={money(expense)} tint="red"/></div>
  <div className="split-head"><h2>Gastos por categoria</h2><button onClick={()=>go('transactions')}>Ver lançamentos <ChevronRight size={15}/></button></div>
  <section className="card category-card">{catTotals.length?<><div className="donut-wrap"><Donut data={catTotals}/><div className="donut-center"><strong>{money(expense)}</strong><span>no mês</span></div></div><div className="legend">{catTotals.slice(0,5).map(c=><div key={c.name}><span className="dot" style={{background:c.color}}/><span>{c.name}</span><strong>{Math.round(c.value/expense*100)}%</strong></div>)}</div></>:<Empty text="Ainda não há gastos neste mês."/>}</section>
  <BillsWidget transactions={transactions} toggle={toggle}/>
  <section className="card budget-card"><div className="split-head"><div><span className="eyebrow">Termômetro de orçamento</span><h2>{budgetPct}% da renda consumida</h2></div><span className={`status-pill ${budgetPct>90?'danger':budgetPct>70?'warning':'success'}`}>{budgetPct>90?'Atenção':budgetPct>70?'No limite':'Saudável'}</span></div><div className="progress"><i style={{width:`${Math.min(budgetPct,100)}%`,background:budgetPct>90?'#ef4444':budgetPct>70?'#f59e0b':'#10b981'}}/></div><p>{budgetPct<=70?'Você está dentro de uma zona confortável. Continue assim.':budgetPct<=90?'Seus gastos estão se aproximando do limite planejado.':'O mês está apertado. Veja as sugestões do Coach.'}</p></section>
  <div className="split-head"><h2>Movimentações recentes</h2><button onClick={()=>go('transactions')}>Ver todas <ChevronRight size={15}/></button></div><section className="card transaction-list">{transactions.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4).map(t=><Transaction key={t.id} t={t} compact/>)}</section>
</>}
function Stat({icon:Icon,label,value,tint}){return <div className="stat-card"><div className={`stat-icon ${tint}`}><Icon size={17}/></div><span>{label}</span><strong>{value}</strong></div>}
function Donut({data}){const total=data.reduce((s,d)=>s+d.value,0);let start=0;const stops=data.map(d=>{const end=start+d.value/total*360;const x=`${d.color} ${start}deg ${end}deg`;start=end;return x}).join(',');return <div className="donut" style={{background:`conic-gradient(${stops})`}}/>}
function Empty({text}){return <div className="empty">{text}</div>}
function Transaction({t,compact=false,toggle,remove,onEdit}){return <div className="transaction" onClick={()=>onEdit?.(t)}><div className={`tx-icon ${t.type}`}>{t.type==='entrada'?<ArrowUpRight size={17}/>:<ArrowDownLeft size={17}/>}</div><div className="tx-copy"><strong>{t.description}</strong><span>{t.category} · {fmtDate(t.date)} {t.seriesId?'· recorrente':''}</span></div><div className="tx-amount"><strong className={t.type}>{t.type==='entrada'?'+':'−'} {money(t.amount)}</strong>{!compact&&<span className={`tx-status ${t.status}`}>{t.status==='pago'?'Pago':'Pendente'}</span>}</div>{!compact&&<div className="tx-actions"><button onClick={(e)=>{e.stopPropagation();onEdit?.(t)}} title="Editar">✎</button><button onClick={(e)=>{e.stopPropagation();toggle(t.id)}} title="Alternar status"><Check size={15}/></button><button onClick={(e)=>{e.stopPropagation();remove(t.id)}} title="Excluir"><Trash2 size={15}/></button></div>}</div>}
function Transactions({filtered,filter,setFilter,toggle,remove,setModal,onEdit}){return <><SectionTitle eyebrow="Movimentações" title="Tudo no seu ritmo." action={<button className="primary small" onClick={()=>setModal(true)}><Plus size={16}/> Novo lançamento</button>}/><div className="filter-row">{[['todas','Todas'],['entradas','Entradas'],['saidas','Saídas'],['pendentes','Pendentes']].map(([id,l])=><button className={filter===id?'selected':''} key={id} onClick={()=>setFilter(id)}>{l}</button>)}</div><section className="card transaction-list full-list">{filtered.length?filtered.map(t=><Transaction key={t.id} t={t} toggle={toggle} remove={remove} onEdit={onEdit}/>):<Empty text="Nenhum lançamento encontrado neste filtro."/>}</section></>}
function BillsWidget({transactions,toggle}){const bills=transactions.filter(t=>t.type==='saida'&&t.status==='pendente').sort((a,b)=>a.date.localeCompare(b.date));return <section className="card bills-widget"><div className="split-head"><div><span className="eyebrow">Prioridade do mês</span><h2>Contas a pagar</h2></div><span className="bill-count">{bills.length}</span></div>{bills.length?<div className="widget-bills">{bills.map(t=><div className="widget-bill" key={t.id}><div className={`widget-bill-icon ${t.category?.toLowerCase().replace(/[^a-z]/g,'')}`}><ArrowDownLeft size={15}/></div><div className="widget-bill-copy"><strong>{t.description}</strong><span>Vence em {fmtDate(t.date)}</span></div><strong className="widget-bill-value">{money(t.amount)}</strong><button className="quick-pay" onClick={()=>toggle(t.id)} aria-label={`Marcar ${t.description} como pago`}><Check size={16}/></button></div>)}</div>:<div className="paid-empty"><Check size={17}/><span>Tudo certo. Nenhuma conta pendente neste mês.</span></div>}</section>}
function BillSchedule({transactions,month,toggle}){const start=new Date(`${month}-15T12:00:00`);const keys=Array.from({length:4},(_,i)=>{const d=new Date(start);d.setMonth(d.getMonth()+i);return monthKey(iso(d))});const bills=transactions.filter(t=>t.type==='saida'&&t.status==='pendente'&&keys.includes(monthKey(t.date))).sort((a,b)=>a.date.localeCompare(b.date));const current=bills.filter(t=>monthKey(t.date)===month).reduce((s,t)=>s+t.amount,0);const nextKey=keys[1];const next=bills.filter(t=>monthKey(t.date)===nextKey).reduce((s,t)=>s+t.amount,0);return <section className="card bills-card"><div className="split-head"><div><span className="eyebrow">Obrigações mensais</span><h2>Cronograma de contas a pagar</h2></div><CalendarDays size={19} className="schedule-icon"/></div>{bills.length?<><div className="bills-table"><div className="bill-row bill-head"><span>Mês / vencimento</span><span>Conta</span><span>Valor</span><span>Status</span></div>{bills.map(t=><div className="bill-row" key={t.id}><span>{monthLabel(monthKey(t.date)).split(' ')[0]} · {fmtDate(t.date).slice(0,5)}</span><strong>{t.description}</strong><span>{money(t.amount)}</span><button className="bill-status" onClick={()=>toggle(t.id)}><Check size={13}/> Pagar</button></div>)}</div><div className="bill-totals"><span>Falta pagar neste mês <b>{money(current)}</b></span><span>Comprometido próximo mês <b>{money(next)}</b></span></div></>:<Empty text="Nenhuma conta pendente nos próximos meses."/>}</section>}
function CloudSyncIcon({status}){if(status==='local')return <span className="sync-indicator local"><CloudOffIcon/> local</span>;return <span className={`sync-indicator ${status}`}><CloudIcon/>{status==='syncing'?'sincronizando':status==='error'?'erro de sync':'sincronizado'}</span>}
function CloudIcon(){return <span aria-hidden="true">☁</span>}
function CloudOffIcon(){return <span aria-hidden="true">⌁</span>}
function Future({projections,transactions,month,toggle}){const max=Math.max(...projections.flatMap(p=>[p.income,p.expense]),1);return <><SectionTitle eyebrow="Projeção futura" title="O que vem pela frente." action={<div className="mini-badge"><TrendingUp size={15}/> 6 meses</div>}/><BillSchedule transactions={transactions} month={month} toggle={toggle}/><section className="card chart-card"><div className="chart-legend"><span><i className="legend-income"/> Receitas</span><span><i className="legend-expense"/> Despesas</span></div><div className="bar-chart">{projections.map(p=><div className="bar-group" key={p.key}><div className="bars"><i style={{height:`${p.income/max*100}%`}}/><b style={{height:`${p.expense/max*100}%`}}/></div><span>{p.label}</span></div>)}</div></section><div className="timeline">{projections.map(p=>{const s=p.income-p.expense;return <section className="card timeline-card" key={p.key}><div className="timeline-head"><div><span className="eyebrow">{monthLabel(p.key)}</span><h2>{s>=0?'Sobra estimada':'Mês no vermelho'}</h2></div><strong className={s>=0?'positive':'negative'}>{s>=0?'+':''}{money(s)}</strong></div><div className="timeline-lines"><span><ArrowUpRight size={15}/> A receber <b>{money(p.income)}</b></span><span><ArrowDownLeft size={15}/> Comprometido <b>{money(p.expense)}</b></span></div></section>})}</div></>}
function Coach({nonEssential,needs,wants,income,goal,setGoal,goalMonthly,avgSurplus,gap}){const needPct=income?needs/income*100:0;const wantPct=income?wants/income*100:0;return <><SectionTitle eyebrow="Coach financeiro" title="Decisões mais leves." action={<div className="coach-orb"><Sparkles size={17}/></div>}/><div className="coach-intro"><Sparkles size={18}/><p>Analisei seus lançamentos recentes. Aqui estão os próximos passos mais importantes para você.</p></div><section className="card coach-card"><div className="coach-card-title"><div className="coach-icon coral"><ScissorsIcon/></div><div><span className="eyebrow">Diagnóstico de cortes</span><h2>Onde enxugar gastos</h2></div></div>{nonEssential.length?nonEssential.map(x=><div className="advice" key={x.category}><div><strong>{x.category}</strong><span>Você comprometeu {money(x.value)} este mês.</span></div><div><b>{money(x.value*.2)}</b><span>economia/mês · {money(x.value*.2*12)} em 1 ano</span></div></div>):<Empty text="Cadastre gastos não essenciais para receber sugestões."/>}</section><section className="card coach-card"><div className="coach-card-title"><div className="coach-icon indigo"><Target size={18}/></div><div><span className="eyebrow">Regra 50-30-20 adaptada</span><h2>Seu equilíbrio financeiro</h2></div></div><Pillar label="Necessidades" value={needs} pct={needPct} ideal="50%" color="#8b5cf6"/><Pillar label="Desejos / estilo de vida" value={wants} pct={wantPct} ideal="30%" color="#ec4899"/><Pillar label="Sobra para guardar" value={Math.max(0,income-needs-wants)} pct={Math.max(0,100-needPct-wantPct)} ideal="20%" color="#10b981"/><p className="coach-note"><Lightbulb size={15}/> {needPct>50?'Suas necessidades estão acima do ideal. Revise despesas fixas e renegocie contas.':wantPct>30?'Seu estilo de vida está consumindo mais que o recomendado. Um corte de 20% já faz diferença.':'Seu desenho está saudável. Priorize automatizar uma reserva mensal.'}</p></section><section className="card coach-card goal-card"><div className="coach-card-title"><div className="coach-icon green"><Target size={18}/></div><div><span className="eyebrow">Simulador de metas</span><h2>Como tornar seu objetivo viável?</h2></div></div><div className="goal-form"><label>Nome da meta<input value={goal.name} onChange={e=>setGoal({...goal,name:e.target.value})}/></label><div className="goal-grid"><label>Valor alvo (R$)<input type="number" value={goal.target} onChange={e=>setGoal({...goal,target:e.target.value})}/></label><label>Prazo (meses)<input type="number" value={goal.months} onChange={e=>setGoal({...goal,months:e.target.value})}/></label></div></div><div className={`goal-result ${gap?'is-gap':'is-ok'}`}><div className="goal-result-icon">{gap?<TrendingDown size={18}/>:<Check size={18}/>}</div><div><strong>{gap?`Falta ${money(gap)} por mês para ${goal.name}.`:`Sua sobra média de ${money(avgSurplus)} já viabiliza ${goal.name}.`}</strong><span>{gap?'Reduza 20% em Lazer ou Alimentação para liberar esse valor.':'Mantenha o ritmo e você chega ao objetivo dentro do prazo.'}</span></div></div><div className="goal-metric"><span>Necessário por mês <b>{money(goalMonthly)}</b></span><span>Sobra média projetada <b>{money(avgSurplus)}</b></span></div></section></>}
function Pillar({label,value,pct,ideal,color}){return <div className="pillar"><div><span>{label}</span><b>{Math.round(pct)}% <small>ideal {ideal}</small></b></div><div className="progress"><i style={{width:`${Math.min(pct,100)}%`,background:color}}/></div><span className="pillar-value">{money(value)}</span></div>}
function ScissorsIcon(){return <span style={{fontSize:17}}>✂</span>}
function Modal({form,setForm,onClose,submit,editing}){return <div className="modal-backdrop"><div className="modal"><div className="modal-head"><div><span className="eyebrow">{editing?'Editar lançamento':'Novo lançamento'}</span><h2>{editing?'Atualizar movimentação':'Registrar movimentação'}</h2></div><button onClick={onClose}><X size={19}/></button></div><form onSubmit={submit}><div className="segmented"><button type="button" className={form.type==='saida'?'active red':''} onClick={()=>setForm({...form,type:'saida'})}>Saída</button><button type="button" className={form.type==='entrada'?'active green':''} onClick={()=>setForm({...form,type:'entrada'})}>Entrada</button></div><label>Descrição<input autoFocus placeholder="Ex: Mercado, salário..." value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><div className="form-grid"><label>Valor (R$)<input required type="number" step="0.01" placeholder="0,00" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/></label><label>Data<input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label></div><div className="form-grid"><label>Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="pago">Já pago / recebido</option><option value="pendente">Pendente</option></select></label><label>Categoria<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{CATS.map(c=><option key={c}>{c}</option>)}</select></label></div>{!editing&&<><label>Repetição<select value={form.repeat} onChange={e=>setForm({...form,repeat:e.target.value})}><option value="unica">Única</option><option value="fixa">Fixa mensal (12 meses)</option><option value="parcelada">Parcelada</option></select></label>{form.repeat==='parcelada'&&<label>Número de parcelas<input type="number" min="2" max="24" value={form.installments} onChange={e=>setForm({...form,installments:e.target.value})}/></label>}</>}<button className="primary submit" type="submit"><Check size={17}/> {editing?'Salvar alterações':'Salvar lançamento'}</button></form></div></div>}
function SettingsPanel({onClose,exportData,importData,reset,examples,theme,setTheme,user,logout,switchAccount}){return <div className="modal-backdrop"><div className="modal settings"><div className="modal-head"><div><span className="eyebrow">Seu espaço</span><h2>Configurações</h2></div><button onClick={onClose}><X size={19}/></button></div><div className="settings-body"><div className="profile-card"><div className="avatar">{(user?.email||'V').slice(0,1).toUpperCase()}</div><div><strong>{user?.user_metadata?.name||user?.email||'Modo Visitante'}</strong><span>{user?.email||'Seus dados ficam neste dispositivo'}</span></div></div><button className="settings-action account-action" onClick={switchAccount}><RotateCcw size={17}/><span><b>Entrar em outra conta / Criar conta</b><small>Trocar perfil sem apagar seus dados na nuvem</small></span></button>{user&&<button className="settings-action logout-action" onClick={logout}><X size={17}/><span><b>Sair da conta (Logout)</b><small>Voltar para a tela de login</small></span></button>}<div className="settings-section"><span className="eyebrow">Aparência</span><div className="theme-switch"><button className={theme==='light'?'selected':''} onClick={()=>setTheme('light')}>☼ Claro</button><button className={theme==='dark'?'selected':''} onClick={()=>setTheme('dark')}>◐ Escuro</button></div></div><div className="settings-note"><CircleDollarSign size={20}/><p>{user?'Sincronização em nuvem ativa para esta conta.':'Você está no modo visitante. Crie uma conta para sincronizar entre dispositivos.'}</p></div><div className="settings-section"><span className="eyebrow">Gerenciamento de dados</span><button className="settings-action" onClick={examples}><RotateCcw size={17}/><span><b>Carregar exemplo</b><small>Recomeçar com um cenário realista</small></span></button><button className="settings-action" onClick={exportData}><Download size={17}/><span><b>Exportar dados</b><small>Salvar uma cópia dos lançamentos</small></span></button><label className="settings-action"><Upload size={17}/><span><b>Importar backup JSON</b><small>Restaurar dados de outro dispositivo</small></span><input type="file" accept="application/json" onChange={importData}/></label><button className="settings-action danger-action" onClick={reset}><Trash2 size={17}/><span><b>Zerar conta</b><small>Apagar todos os lançamentos locais</small></span></button></div></div></div></div>}

export default App;

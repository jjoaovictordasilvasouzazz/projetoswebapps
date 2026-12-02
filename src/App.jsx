import React, { useEffect, useMemo, useState } from 'react';

const initialLocations = [
  { name: 'Pesqueiro demonstração – Minas Gerais', city: 'Belo Horizonte', state: 'MG', species: 'Tilápia, Tambaqui', status: 'Exemplo demonstrativo' },
  { name: 'Pesqueiro demonstração – São Paulo', city: 'Campinas', state: 'SP', species: 'Pacu, Tilápia', status: 'Exemplo demonstrativo' },
  { name: 'Pesqueiro demonstração – Goiás', city: 'Goiânia', state: 'GO', species: 'Tambaqui, Pintado', status: 'Exemplo demonstrativo' }
];
const species = [
  ['Tambaqui', 'Frutas, massas e rações podem ser usadas conforme o local e a época.'],
  ['Tilápia', 'Milho, massa e pequenas iscas artificiais podem funcionar em diferentes situações.'],
  ['Pacu', 'Frutas, sementes e massas são opções comuns em pesqueiros.'],
  ['Pintado', 'Procure informações específicas do pesqueiro sobre iscas permitidas e alimentação.'],
  ['Traíra', 'Iscas artificiais podem ser uma alternativa em locais onde seu uso é permitido.'],
  ['Tucunaré', 'Iscas artificiais são bastante utilizadas; respeite regras e tamanhos locais.']
];

export default function App() {
  const [page, setPage] = useState('Início');
  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('Todos');
  const [locations, setLocations] = useState(() => {
    try { return [...initialLocations, ...JSON.parse(localStorage.getItem('rei-locations') || '[]')]; }
    catch { return initialLocations; }
  });
  const [diary, setDiary] = useState(() => {
    try { return JSON.parse(localStorage.getItem('rei-diary') || '[]'); } catch { return []; }
  });
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installHelp, setInstallHelp] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [form, setForm] = useState({ name: '', city: '', state: 'MG', species: '' });
  const [diaryForm, setDiaryForm] = useState({ place: '', date: '', notes: '' });

  useEffect(() => {
    const handler = (e) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const filtered = useMemo(() => locations.filter((l) =>
    (stateFilter === 'Todos' || l.state === stateFilter) &&
    `${l.name} ${l.city} ${l.state} ${l.species}`.toLowerCase().includes(query.toLowerCase())
  ), [locations, query, stateFilter]);

  async function installApp() {
    if (!installPrompt) { setInstallHelp(true); return; }
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  function addLocation(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.city.trim()) return;
    const newItem = { ...form, status: 'Enviado pela comunidade — aguardando verificação' };
    const userItems = [...locations.filter(x => !initialLocations.some(d => d.name === x.name)), newItem];
    localStorage.setItem('rei-locations', JSON.stringify(userItems));
    setLocations([...locations, newItem]);
    setForm({ name: '', city: '', state: 'MG', species: '' });
    alert('Local salvo neste dispositivo. A publicação nacional exigirá uma base de dados online.');
  }

  function addDiary(e) {
    e.preventDefault();
    const updated = [{ ...diaryForm, id: Date.now() }, ...diary];
    setDiary(updated);
    localStorage.setItem('rei-diary', JSON.stringify(updated));
    setDiaryForm({ place: '', date: '', notes: '' });
  }

  function askGuide(e) {
    e.preventDefault();
    const q = question.toLowerCase();
    let result = 'Para melhorar suas chances, observe a espécie presente, a profundidade, a temperatura, o horário e as regras do local. Comece com uma montagem simples e mude uma variável por vez. Nenhuma isca garante captura.';
    if (q.includes('tilápia')) result = 'Para tilápia, consulte o que o pesqueiro costuma fornecer como alimento. Milho, massas e rações podem ser opções, mas teste pequenas variações e respeite as regras do local.';
    else if (q.includes('tambaqui')) result = 'Para tambaqui, frutas, massas e rações são opções comuns em pesqueiros. Pergunte quais iscas são permitidas e observe em qual profundidade os peixes estão se alimentando.';
    else if (q.includes('pacu')) result = 'Para pacu, frutas, sementes e massas podem ser alternativas. A preferência varia conforme o pesqueiro, então vale perguntar sobre a alimentação oferecida aos peixes.';
    setAnswer(result);
  }

  const pages = ['Início', 'Explorar pesqueiros', 'Guia de espécies', 'Rei Inteligente', 'Diário de pesca'];
  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" onClick={(e) => {e.preventDefault(); setPage('Início');}}>
        <span className="brand-mark">♛</span><span><strong>REI DA PESCA</strong><small>Pesque melhor. Aprenda mais.</small></span>
      </a>
      <button className="install-btn" onClick={installApp}>＋ Instalar aplicativo</button>
    </header>
    <nav className="nav">{pages.map(p => <button key={p} className={page === p ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>)}</nav>
    <main>
      {page === 'Início' && <section className="hero">
        <div className="hero-copy"><span className="eyebrow">SEU PARCEIRO DE PESCARIA</span><h1>Mais conhecimento.<br/><em>Mais peixe na linha.</em></h1>
          <p>Encontre pesqueiros, descubra técnicas e acompanhe sua evolução a cada pescaria.</p>
          <div className="hero-actions"><button className="primary" onClick={() => setPage('Explorar pesqueiros')}>Explorar pesqueiros</button><button className="secondary" onClick={() => setPage('Rei Inteligente')}>Pedir uma dica</button></div>
        </div>
        <div className="hero-art"><div className="sun"></div><div className="water">〰　〰　〰</div><div className="fish">🐟</div><div className="art-label">A próxima história começa aqui.</div></div>
      </section>}
      {page === 'Início' && <section className="feature-grid">
        <article><span>⌕</span><h3>Encontre seu lugar</h3><p>Pesquise locais de pesca por estado, cidade e espécies.</p></article>
        <article><span>♧</span><h3>Aprenda técnicas</h3><p>Conheça espécies, iscas e orientações para cada situação.</p></article>
        <article><span>▤</span><h3>Registre sua evolução</h3><p>Guarde suas experiências no diário de pesca.</p></article>
      </section>}
      {page === 'Explorar pesqueiros' && <section className="content">
        <span className="eyebrow">DIRETÓRIO NACIONAL</span><h1>Encontre seu próximo pesqueiro</h1><p className="muted">Os locais abaixo são exemplos de demonstração, não estabelecimentos confirmados.</p>
        <div className="filters"><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar por nome, cidade ou espécie..." /><select value={stateFilter} onChange={e => setStateFilter(e.target.value)}><option>Todos</option>{['MG','SP','RJ','ES','GO','DF','BA','PR','SC','RS','MT','MS','TO','PA','AM','RO','AC','AP','RR','MA','PI','CE','RN','PB','PE','AL','SE'].map(s=><option key={s}>{s}</option>)}</select></div>
        <div className="location-grid">{filtered.map((l,i)=><article className="location" key={i}><div className="location-icon">🎣</div><span className="tag">{l.state}</span><h3>{l.name}</h3><p>{l.city} · {l.species || 'Espécies não informadas'}</p><small>{l.status}</small></article>)}</div>
        <form className="panel" onSubmit={addLocation}><h2>Conhece um pesqueiro?</h2><p>Envie os dados para contribuir com o diretório. O cadastro fica neste aparelho nesta versão demonstrativa.</p><div className="form-grid"><input required placeholder="Nome do local" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><input required placeholder="Cidade" value={form.city} onChange={e=>setForm({...form,city:e.target.value})}/><select value={form.state} onChange={e=>setForm({...form,state:e.target.value})}>{['MG','SP','RJ','ES','GO','DF','BA','PR','SC','RS','MT','MS','TO','PA','AM','RO','AC','AP','RR','MA','PI','CE','RN','PB','PE','AL','SE'].map(s=><option key={s}>{s}</option>)}</select><input placeholder="Espécies encontradas" value={form.species} onChange={e=>setForm({...form,species:e.target.value})}/></div><button className="primary">Enviar local</button></form>
      </section>}
      {page === 'Guia de espécies' && <section className="content"><span className="eyebrow">APRENDA A LER A ÁGUA</span><h1>Guia de espécies</h1><p className="muted">Orientações iniciais. A resposta dos peixes varia conforme o ambiente e a época.</p><div className="species-grid">{species.map(([name,desc])=><article key={name} className="species"><div className="species-emoji">🐠</div><h3>{name}</h3><p>{desc}</p></article>)}</div></section>}
      {page === 'Rei Inteligente' && <section className="content narrow"><span className="eyebrow">ORIENTAÇÃO PARA SUA PESCARIA</span><h1>Rei Inteligente</h1><p className="muted">Conte o que está acontecendo e receba uma orientação inicial. As respostas são demonstrativas e não substituem informações do pesqueiro.</p><form className="panel" onSubmit={askGuide}><label>Qual é sua dúvida?</label><textarea rows="4" value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ex.: Estou tentando pegar tambaqui em um pesqueiro. O que posso observar?"/><button className="primary">Enviar pergunta</button></form>{answer && <article className="answer"><strong>Orientação do Rei</strong><p>{answer}</p></article>}</section>}
      {page === 'Diário de pesca' && <section className="content narrow"><span className="eyebrow">SUAS MEMÓRIAS DE PESCARIA</span><h1>Diário de pesca</h1><form className="panel" onSubmit={addDiary}><input required placeholder="Nome do pesqueiro ou local" value={diaryForm.place} onChange={e=>setDiaryForm({...diaryForm,place:e.target.value})}/><input type="date" value={diaryForm.date} onChange={e=>setDiaryForm({...diaryForm,date:e.target.value})}/><textarea rows="3" placeholder="Como foi a pescaria? Iscas, condições, aprendizados..." value={diaryForm.notes} onChange={e=>setDiaryForm({...diaryForm,notes:e.target.value})}/><button className="primary">Salvar registro</button></form><div className="diary-list">{diary.map(d=><article className="diary-entry" key={d.id}><strong>{d.place}</strong><small>{d.date || 'Data não informada'}</small><p>{d.notes}</p></article>)}{diary.length===0 && <p className="muted">Você ainda não tem registros salvos neste aparelho.</p>}</div></section>}
    </main>
    <footer><strong>REI DA PESCA</strong><span>Pesque com conhecimento e responsabilidade.</span><small>Confira sempre as regras locais, períodos de defeso e tamanhos mínimos permitidos.</small></footer>
    {installHelp && <div className="modal-backdrop" onClick={()=>setInstallHelp(false)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setInstallHelp(false)}>×</button><h2>Adicionar à tela inicial</h2><p><b>No iPhone:</b> abra este site no Safari, toque em Compartilhar e escolha “Adicionar à Tela de Início”.</p><p><b>No Android:</b> abra no Chrome, toque no menu ⋮ e escolha “Instalar app” ou “Adicionar à tela inicial”.</p><p className="muted">A opção aparece depois que o site estiver publicado em um endereço HTTPS compatível.</p></div></div>}
  </div>;
}

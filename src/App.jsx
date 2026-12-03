import React, { useEffect, useMemo, useState } from 'react';

const initialLocations = [
  { name: 'Pesqueiro demonstração – Minas Gerais', city: 'Belo Horizonte', state: 'MG', species: 'Tilápia, Tambaqui', status: 'Exemplo demonstrativo' },
  { name: 'Pesqueiro demonstração – São Paulo', city: 'Campinas', state: 'SP', species: 'Pacu, Tilápia', status: 'Exemplo demonstrativo' },
  { name: 'Pesqueiro demonstração – Goiás', city: 'Goiânia', state: 'GO', species: 'Tambaqui, Pintado', status: 'Exemplo demonstrativo' }
];

const stateCodes = ['MG', 'SP', 'RJ', 'ES', 'GO', 'DF', 'BA', 'PR', 'SC', 'RS', 'MT', 'MS', 'TO', 'PA', 'AM', 'RO', 'AC', 'AP', 'RR', 'MA', 'PI', 'CE', 'RN', 'PB', 'PE', 'AL', 'SE'];

const species = [
  { name: 'Tambaqui', description: 'Frutas, massas e rações podem ser usadas conforme o local e a época.', image: '/images/fish-tambaqui.jpg' },
  { name: 'Tambacu', description: 'Híbrido comum em pesqueiros; alimentação e iscas variam conforme o manejo.', image: '/images/fish-tambacu.jpg' },
  { name: 'Tilápia', description: 'Milho, massa e pequenas iscas artificiais podem funcionar em diferentes situações.', image: '/images/fish-tilapia.jpg' },
  { name: 'Pintado', description: 'Procure informações específicas do pesqueiro sobre iscas permitidas e alimentação.', image: '/images/fish-pintado.jpg' },
  { name: 'Matrinxã', description: 'Iscas naturais ou artificiais podem funcionar; observe as regras do local.', image: '/images/fish-matrinxa.jpg' },
  { name: 'Pacu', description: 'Frutas, sementes e massas são opções comuns em pesqueiros.', image: '/images/fish-pacu.jpg' },
  { name: 'Traíra', description: 'Iscas artificiais podem ser uma alternativa onde seu uso é permitido.', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Hoplias_malabaricus1.jpg' },
  { name: 'Tucunaré', description: 'Iscas artificiais são bastante utilizadas; respeite regras e tamanhos locais.', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Cichla_temensis.jpg' },
  { name: 'Pirarara', description: 'Peixe de couro de grande porte; confirme a ocorrência no pesqueiro e as regras de manejo.', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Pirarara_%283579277740%29.jpg?width=900' },
  { name: 'Pirarucu', description: 'Espécie de grande porte; confirme a presença e as regras do local antes da pescaria.', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Arapaima-full.jpg?width=900' }
];

const icons = {
  home: <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />,
  pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  fish: <><path d="M3 12c2.4-3.1 5.5-4.7 9-4.7 3 0 5.8 1.2 8.3 3.6l2.7-2.4v7l-2.7-2.4c-2.5 2.4-5.3 3.6-8.3 3.6-3.5 0-6.6-1.6-9-4.7Z" /><circle cx="12" cy="10.5" r=".7" fill="currentColor" stroke="none" /></>,
  book: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M8 8h8M8 12h8M8 16h5M9 2v4M15 2v4" /></>,
  spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /></>,
  bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" /></>
};

function Icon({ name, size = 24 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>;
}

function readArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function readLocations() {
  const saved = readArray('rei-locations');
  const legacy = saved.length ? [] : readArray('rpplaces');
  return [...initialLocations, ...(saved.length ? saved : legacy.map(item => ({
    ...item,
    state: String(item.state || 'MG').toUpperCase(),
    status: item.status || 'Cadastro comunitário — aguardando verificação'
  })))];
}

export default function App() {
  const [page, setPage] = useState('Início');
  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('Todos');
  const [googlePlaceName, setGooglePlaceName] = useState('');
  const [googleCity, setGoogleCity] = useState('');
  const [googleState, setGoogleState] = useState('');
  const [googlePlaces, setGooglePlaces] = useState([]);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState('');
  const [googleHasSearched, setGoogleHasSearched] = useState(false);
  const [locations, setLocations] = useState(readLocations);
  const [diary, setDiary] = useState(() => {
    const saved = readArray('rei-diary');
    return saved.length ? saved : readArray('rpdiary').map((entry, index) => ({ ...entry, id: entry.id || Date.now() + index }));
  });
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installHelp, setInstallHelp] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [form, setForm] = useState({ name: '', city: '', state: 'MG', species: '' });
  const [diaryForm, setDiaryForm] = useState({ place: '', date: '', notes: '' });

  useEffect(() => {
    const handler = event => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    localStorage.setItem('rei-diary', JSON.stringify(diary));
  }, [diary]);

  const filtered = useMemo(() => locations.filter(location =>
    (stateFilter === 'Todos' || location.state === stateFilter) &&
    (location.name + ' ' + location.city + ' ' + location.state + ' ' + (location.species || '')).toLowerCase().includes(query.toLowerCase())
  ), [locations, query, stateFilter]);

  function navigate(nextPage) {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function installApp() {
    if (!installPrompt) {
      setInstallHelp(true);
      return;
    }
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  async function searchGooglePlaces(event) {
    event.preventDefault();
    if (!googleCity.trim() || googleLoading) return;
    setGoogleLoading(true);
    setGoogleError('');
    setGooglePlaces([]);
    setGoogleHasSearched(true);

    try {
      const params = new URLSearchParams({
        cidade: googleCity.trim(),
        estado: googleState,
        nome: googlePlaceName.trim()
      });
      const response = await fetch(`/api/pesqueiros?${params.toString()}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Não foi possível buscar pesqueiros agora.');
      setGooglePlaces(Array.isArray(payload.places) ? payload.places : []);
    } catch (error) {
      setGoogleError(error.message || 'Não foi possível buscar pesqueiros agora.');
    } finally {
      setGoogleLoading(false);
    }
  }

  function addLocation(event) {
    event.preventDefault();
    if (!form.name.trim() || !form.city.trim()) return;
    const newItem = { ...form, status: 'Enviado pela comunidade — aguardando verificação' };
    const userItems = locations.filter(location => !initialLocations.some(demo => demo.name === location.name));
    const updated = [...userItems, newItem];
    localStorage.setItem('rei-locations', JSON.stringify(updated));
    setLocations([...locations, newItem]);
    setForm({ name: '', city: '', state: 'MG', species: '' });
    alert('Local salvo neste dispositivo. A publicação nacional exigirá uma base de dados online.');
  }

  function addDiary(event) {
    event.preventDefault();
    const updated = [{ ...diaryForm, id: Date.now() }, ...diary];
    setDiary(updated);
    setDiaryForm({ place: '', date: '', notes: '' });
  }

  function askGuide(event) {
    event.preventDefault();
    const questionText = question.toLowerCase();
    let result = 'Observe a espécie presente, a profundidade, a temperatura, o horário e as regras do local. Comece com uma montagem simples e mude uma variável por vez. Nenhuma isca garante captura.';
    if (questionText.includes('tilápia')) result = 'Para tilápia, consulte o que o pesqueiro costuma fornecer como alimento. Milho, massas e rações podem ser opções, mas teste pequenas variações e respeite as regras do local.';
    else if (questionText.includes('tambaqui')) result = 'Para tambaqui, frutas, massas e rações são opções comuns em pesqueiros. Pergunte quais iscas são permitidas e observe em qual profundidade os peixes estão se alimentando.';
    else if (questionText.includes('pacu')) result = 'Para pacu, frutas, sementes e massas podem ser alternativas. A preferência varia conforme o pesqueiro, então vale perguntar sobre a alimentação oferecida aos peixes.';
    setAnswer(result);
  }

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" onClick={event => { event.preventDefault(); navigate('Início'); }}>
        <img src="/images/brand-header.jpg" alt="Rei da Pesca — pesque melhor, viva essa paixão" />
      </a>
      <button className="install-btn" type="button" onClick={installApp} aria-label="Instalar aplicativo">
        <Icon name="bell" size={22} />
      </button>
    </header>

    <main className={page === 'Início' ? 'home-main' : 'page-main'}>
      {page === 'Início' && <>
        <section className="home-hero" aria-label="Encontre os melhores pesqueiros do Brasil">
          <h1 className="sr-only">Encontre os melhores pesqueiros do Brasil</h1>
          <button className="hero-search-hotspot" type="button" aria-label="Buscar pesqueiros" onClick={() => navigate('Explorar pesqueiros')} />
        </section>

        <section className="shortcut-grid" aria-label="Acesso rápido">
          {[
            { label: 'Pesqueiros', page: 'Explorar pesqueiros', icon: 'pin' },
            { label: 'Guia de Peixes', page: 'Guia de espécies', icon: 'fish' },
            { label: 'Meu Diário', page: 'Diário de pesca', icon: 'book' },
            { label: 'Rei Inteligente', page: 'Rei Inteligente', icon: 'spark' }
          ].map(item => <button className="shortcut-card" key={item.page} type="button" onClick={() => navigate(item.page)}>
            <Icon name={item.icon} size={34} />
            <span>{item.label}</span>
          </button>)}
        </section>

        <section className="home-section">
          <div className="section-heading">
            <h2><Icon name="fish" size={27} />Guia de Peixes</h2>
            <button type="button" onClick={() => navigate('Guia de espécies')}>Ver todos <span aria-hidden="true">→</span></button>
          </div>
          <div className="home-fish-grid">
            {species.slice(0, 6).map(item => <button className="fish-card" type="button" key={item.name} onClick={() => navigate('Guia de espécies')} aria-label={'Abrir guia: ' + item.name}>
              {item.image ? <img src={item.image} alt="" loading="lazy" /> : <div className="fish-placeholder"><Icon name="fish" size={40} /></div>}
              <span>{item.name}</span>
            </button>)}
          </div>
        </section>

        <section className="home-section featured-section">
          <div className="section-heading">
            <h2><Icon name="pin" size={27} />Pesqueiros em Destaque</h2>
            <button type="button" onClick={() => navigate('Explorar pesqueiros')}>Ver todos <span aria-hidden="true">→</span></button>
          </div>
          <button className="featured-card" type="button" onClick={() => navigate('Explorar pesqueiros')}>
            <img src="/images/featured-pond.jpg" alt="" loading="lazy" />
            <span className="featured-info">
              <strong>{initialLocations[0].name}</strong>
              <span className="status-pill">{initialLocations[0].status}</span>
              <span><Icon name="pin" size={19} />{initialLocations[0].city} - {initialLocations[0].state}</span>
              <small>Cadastro demonstrativo — confirme os dados antes de visitar.</small>
            </span>
            <span className="featured-arrow" aria-hidden="true">›</span>
          </button>
        </section>
      </>}

      {page === 'Explorar pesqueiros' && <section className="content-section">
        <span className="eyebrow">DIRETÓRIO NACIONAL</span>
        <h1>Encontre seu próximo pesqueiro</h1>
        <p className="muted">Os locais demonstrativos não são estabelecimentos confirmados.</p>
        <form className="panel google-search-panel" onSubmit={searchGooglePlaces}>
          <h2>Encontre pesqueiros no Google</h2>
          <p>Busque locais registrados pelo Google sem sair do aplicativo. Informe a cidade e, se souber, o nome do pesqueiro.</p>
          <div className="google-search-fields">
            <input
              value={googlePlaceName}
              onChange={event => setGooglePlaceName(event.target.value)}
              placeholder="Nome do pesqueiro (opcional)"
              aria-label="Nome do pesqueiro"
            />
            <input
              required
              value={googleCity}
              onChange={event => setGoogleCity(event.target.value)}
              placeholder="Cidade"
              aria-label="Cidade do pesqueiro"
            />
            <select value={googleState} onChange={event => setGoogleState(event.target.value)} aria-label="Estado da cidade">
              <option value="">Todos os estados</option>
              {stateCodes.map(state => <option key={state} value={state}>{state}</option>)}
            </select>
          </div>
          <button className="primary-button google-search-button" type="submit" disabled={googleLoading}>
            {googleLoading ? 'Buscando pesqueiros...' : 'Buscar pesqueiros'}
          </button>
          <small className="google-search-note">Resultados do Google Places. A busca e os locais aparecem aqui no aplicativo.</small>
        </form>
        {googleError && <p className="google-search-message error-message" role="alert">{googleError}</p>}
        {!googleLoading && !googleError && googlePlaces.length > 0 && <section className="google-results" aria-live="polite">
          <div className="google-results-heading">
            <h2>Pesqueiros encontrados</h2>
            <span>{googlePlaces.length} {googlePlaces.length === 1 ? 'local' : 'locais'}</span>
          </div>
          <div className="location-grid">
            {googlePlaces.map(place => <article className="location-card google-location-card" key={place.id}>
              <div className="location-icon"><Icon name="pin" size={25} /></div>
              {place.rating && <span className="google-rating" aria-label={`Avaliação ${place.rating} de 5`}>★ {place.rating.toFixed(1)}{place.userRatingCount ? ` · ${place.userRatingCount} avaliações` : ''}</span>}
              <h2>{place.name}</h2>
              <p>{place.address || 'Endereço não informado pelo Google'}</p>
              {place.category && <small>{place.category}</small>}
              <a className="google-place-link" href={place.mapsUri} target="_blank" rel="noopener noreferrer">Ver no Google Maps ↗</a>
            </article>)}
          </div>
          <small className="google-attribution">Dados de locais e avaliações fornecidos pelo Google.</small>
        </section>}
        {!googleLoading && !googleError && googleHasSearched && googlePlaces.length === 0 && <p className="muted empty-state">Nenhum pesqueiro encontrado nessa cidade. Tente outro nome ou cidade.</p>}
        <div className="filters">
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Filtrar diretório por nome, cidade ou espécie..." aria-label="Filtrar diretório de pesqueiros" />
          <select value={stateFilter} onChange={event => setStateFilter(event.target.value)} aria-label="Filtrar por estado">
            <option>Todos</option>{stateCodes.map(state => <option key={state}>{state}</option>)}
          </select>
        </div>
        <div className="location-grid">
          {filtered.map((location, index) => <article className="location-card" key={location.name + index}>
            <div className="location-icon"><Icon name="pin" size={25} /></div>
            <span className="tag">{location.state}</span>
            <h2>{location.name}</h2>
            <p>{location.city} · {location.species || 'Espécies não informadas'}</p>
            <small>{location.status}</small>
          </article>)}
          {filtered.length === 0 && <p className="muted empty-state">Nenhum pesqueiro encontrado.</p>}
        </div>
        <form className="panel" onSubmit={addLocation}>
          <h2>Conhece um pesqueiro?</h2>
          <p>Envie os dados para contribuir com o diretório. O cadastro fica neste aparelho nesta versão demonstrativa.</p>
          <div className="form-grid">
            <input required placeholder="Nome do local" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} />
            <input required placeholder="Cidade" value={form.city} onChange={event => setForm({ ...form, city: event.target.value })} />
            <select value={form.state} onChange={event => setForm({ ...form, state: event.target.value })}>{stateCodes.map(state => <option key={state}>{state}</option>)}</select>
            <input placeholder="Espécies encontradas" value={form.species} onChange={event => setForm({ ...form, species: event.target.value })} />
          </div>
          <button className="primary-button">Enviar local</button>
        </form>
      </section>}

      {page === 'Guia de espécies' && <section className="content-section">
        <span className="eyebrow">APRENDA A LER A ÁGUA</span>
        <h1>Guia de espécies</h1>
        <p className="muted">Orientações iniciais. A resposta dos peixes varia conforme o ambiente e a época.</p>
        <div className="species-grid">
          {species.map(item => <article key={item.name} className="species-card">
            {item.image ? <img src={item.image} alt={'Peixe: ' + item.name} loading="lazy" /> : <div className="species-placeholder"><Icon name="fish" size={42} /></div>}
            <div><h2>{item.name}</h2><p>{item.description}</p></div>
          </article>)}
        </div>
        <p className="photo-credits">Créditos das fotos: <a href="https://commons.wikimedia.org/wiki/File:Hoplias_malabaricus1.jpg" target="_blank" rel="noopener noreferrer">Traíra — Cláudio D. Timm (CC BY 2.0)</a> · <a href="https://commons.wikimedia.org/wiki/File:Cichla_temensis.jpg" target="_blank" rel="noopener noreferrer">Tucunaré — Tiia Monto (CC BY-SA 3.0)</a> · <a href="https://commons.wikimedia.org/wiki/File:Pirarara_(3579277740).jpg" target="_blank" rel="noopener noreferrer">Pirarara — salles1 (CC BY 2.0)</a> · <a href="https://commons.wikimedia.org/wiki/File:Arapaima-full.jpg" target="_blank" rel="noopener noreferrer">Pirarucu — Superbass (CC BY-SA 3.0)</a>.</p>
      </section>}

      {page === 'Rei Inteligente' && <section className="content-section narrow">
        <span className="eyebrow">ORIENTAÇÃO PARA SUA PESCARIA</span>
        <h1>Rei Inteligente</h1>
        <p className="muted">Conte o que está acontecendo e receba uma orientação inicial. As respostas são demonstrativas e não substituem informações do pesqueiro.</p>
        <form className="panel" onSubmit={askGuide}>
          <label htmlFor="question">Qual é sua dúvida?</label>
          <textarea id="question" rows="4" value={question} onChange={event => setQuestion(event.target.value)} placeholder="Ex.: Estou tentando pegar tambaqui em um pesqueiro. O que posso observar?" />
          <button className="primary-button">Enviar pergunta</button>
        </form>
        {answer && <article className="answer-card"><strong>Orientação do Rei</strong><p>{answer}</p></article>}
      </section>}

      {page === 'Diário de pesca' && <section className="content-section narrow">
        <span className="eyebrow">SUAS MEMÓRIAS DE PESCARIA</span>
        <h1>Diário de pesca</h1>
        <form className="panel" onSubmit={addDiary}>
          <input required placeholder="Nome do pesqueiro ou local" value={diaryForm.place} onChange={event => setDiaryForm({ ...diaryForm, place: event.target.value })} />
          <input type="date" value={diaryForm.date} onChange={event => setDiaryForm({ ...diaryForm, date: event.target.value })} aria-label="Data da pescaria" />
          <textarea rows="3" placeholder="Como foi a pescaria? Iscas, condições, aprendizados..." value={diaryForm.notes} onChange={event => setDiaryForm({ ...diaryForm, notes: event.target.value })} />
          <button className="primary-button">Salvar registro</button>
        </form>
        <div className="diary-list">
          {diary.map((entry, index) => <article className="diary-entry" key={entry.id || index}>
            <strong>{entry.place}</strong><small>{entry.date || 'Data não informada'}</small><p>{entry.notes}</p>
          </article>)}
          {diary.length === 0 && <p className="muted">Você ainda não tem registros salvos neste aparelho.</p>}
        </div>
      </section>}
    </main>

    <footer className="app-footer">
      <strong>REI DA PESCA</strong>
      <span>Pesque com conhecimento e responsabilidade.</span>
      <small>Confira sempre as regras locais, períodos de defeso e tamanhos mínimos permitidos.</small>
    </footer>

    <nav className="bottom-nav" aria-label="Navegação principal">
      {[
        { label: 'Início', page: 'Início', icon: 'home' },
        { label: 'Pesqueiros', page: 'Explorar pesqueiros', icon: 'pin' },
        { label: 'Guia', page: 'Guia de espécies', icon: 'fish' },
        { label: 'Diário', page: 'Diário de pesca', icon: 'book' }
      ].map(item => <button key={item.page} type="button" className={page === item.page ? 'selected' : ''} onClick={() => navigate(item.page)} aria-current={page === item.page ? 'page' : undefined}>
        <Icon name={item.icon} size={25} /><span>{item.label}</span>
      </button>)}
    </nav>

    {installHelp && <div className="modal-backdrop" onClick={() => setInstallHelp(false)}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="install-title" onClick={event => event.stopPropagation()}>
        <button className="close-button" type="button" onClick={() => setInstallHelp(false)} aria-label="Fechar">×</button>
        <h2 id="install-title">Adicionar à tela inicial</h2>
        <p><b>No iPhone:</b> abra este site no Safari, toque em Compartilhar e escolha “Adicionar à Tela de Início”.</p>
        <p><b>No Android:</b> abra no Chrome, toque no menu ⋮ e escolha “Instalar app” ou “Adicionar à tela inicial”.</p>
        <p className="muted">A opção aparece depois que o site estiver publicado em um endereço HTTPS compatível.</p>
      </div>
    </div>}
  </div>;
}

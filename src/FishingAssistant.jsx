import React, { useEffect, useRef, useState } from 'react';
import './assistant.css';

const storageKey = 'rei-assistant-conversation-v1';
const prompts = [
  ['🎣', 'Isca ideal', 'Qual isca devo testar para tambaqui em um pesqueiro?'],
  ['🐟', 'Peixe não bate', 'Os peixes não estão batendo. O que devo testar primeiro?'],
  ['🧰', 'Equipamento', 'Como montar um conjunto para pescar tilápia?'],
  ['📋', 'Planejar pescaria', 'Me ajude a preparar minha próxima pescaria.'],
];
function readConversation() {
  try {
    const items = JSON.parse(sessionStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(items)) return [];
    return items.filter(m => ['user', 'assistant'].includes(m?.role) && typeof m.content === 'string').slice(-12);
  } catch { return []; }
}

export default function FishingAssistant() {
  const [messages, setMessages] = useState(readConversation);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [remaining, setRemaining] = useState(null);
  const ongoing = useRef(null);
  const bottom = useRef(null);
  useEffect(() => () => ongoing.current?.abort(), []);
  useEffect(() => {
    if (!busy) { try { sessionStorage.setItem(storageKey, JSON.stringify(messages)); } catch {} }
    if (messages.length) bottom.current?.scrollIntoView({block: 'nearest'});
  }, [messages, busy]);

  async function send(value) {
    const content = value.trim();
    if (!content || content.length > 1200 || ongoing.current) return;
    const controller = new AbortController();
    ongoing.current = controller;
    const next = [...messages, {role: 'user', content}].slice(-11);
    while (next.length > 1 && next.reduce((sum, message) => sum + message.content.length, 0) > 16000) next.shift();
    setMessages(next);
    setDraft('');
    setError('');
    setBusy(true);
    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        credentials: 'same-origin',
        signal: controller.signal,
        body: JSON.stringify({messages: next}),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.reply !== 'string' || !data.reply.trim())
        throw Error(data.error || 'Não foi possível consultar o Rei. Tente novamente.');
      if (controller.signal.aborted) return;
      setMessages([...next, {role: 'assistant', content: data.reply}]);
      setRemaining(typeof data.remaining === 'number' ? data.remaining : null);
    } catch (e) {
      if (!controller.signal.aborted) {
        setMessages(messages);
        setDraft(content);
        setError(e.message === 'Failed to fetch' ? 'Sem conexão. Confira sua internet e tente novamente.' : e.message);
      }
    } finally {
      if (!controller.signal.aborted) {
        ongoing.current = null;
        setBusy(false);
      }
    }
  }

  function reset() {
    ongoing.current?.abort();
    ongoing.current = null;
    setMessages([]);
    setDraft('');
    setError('');
    setBusy(false);
    try { sessionStorage.removeItem(storageKey); } catch {}
  }

  return <section className="content-section narrow fishing-ai">
    <div className="fishing-ai-heading">
      <span className="fishing-ai-emblem" aria-hidden="true">✦</span>
      <div><h1>Rei Inteligente</h1><p>Seu assistente de pesca com IA</p></div>
      <button type="button" className="fishing-ai-reset" onClick={reset} disabled={!messages.length && !draft && !error}>Nova conversa</button>
    </div>
    <div className="fishing-ai-chat" role="log" aria-label="Conversa com o Rei Inteligente" aria-live="polite">
      {messages.length === 0 && <div className="fishing-ai-welcome">
        <h2>Como está a sua pescaria?</h2>
        <p>Me conte qual peixe você quer pegar, onde está pescando e o que já tentou. Vamos ajustar sua estratégia.</p>
        <div className="fishing-ai-prompts">{prompts.map(([icon, label, prompt]) =>
          <button type="button" key={label} onClick={() => send(prompt)} disabled={busy}><span aria-hidden="true">{icon}</span>{label}</button>)}</div>
      </div>}
      {messages.map((message, index) => <article className={'fishing-ai-message ' + message.role} key={index}>
        <strong>{message.role === 'user' ? 'Você' : 'Rei Inteligente'}</strong>
        <p>{message.content}</p>
      </article>)}
      {busy && <p className="fishing-ai-thinking">O Rei está analisando sua pergunta…</p>}
      <div ref={bottom} />
    </div>
    {error && <p className="fishing-ai-error" role="alert">{error}</p>}
    <form className="fishing-ai-form" onSubmit={e => {e.preventDefault(); send(draft);}}>
      <label htmlFor="fishing-ai-question">Sua pergunta</label>
      <textarea id="fishing-ai-question" rows={3} maxLength={1200} value={draft} onChange={e => setDraft(e.target.value)} placeholder="Ex.: Estou pescando tambaqui com massa…" disabled={busy}/>
      <div className="fishing-ai-actions"><small>{draft.length}/1200{remaining !== null ? ' · ' + remaining + ' consultas restantes hoje' : ''}</small>
      <button type="submit" className="primary-button" disabled={busy || !draft.trim()}>{busy ? 'Consultando…' : 'Enviar →'}</button></div>
    </form>
    <p className="fishing-ai-disclaimer">Requer internet e acesso válido. As mensagens são enviadas ao provedor de IA e ficam no navegador durante a sessão. Não informe dados pessoais. A IA pode errar; confirme regras locais, condições e segurança antes de pescar.</p>
  </section>;
}

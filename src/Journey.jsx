import React, { useState, useEffect } from 'react';
import App, { species, Icon } from './App';
import './journey.css';

const chapters = [
  [
    [
      2,
      'Qual isca você testaria para a tilápia?',
      ['Uma semente de girassol', 'Milho ou massa', 'Só frutas'],
      1,
      'Milho e massa são duas opções para começar.',
    ],
    [
      0,
      'O que considerar na escolha da isca para o tambaqui?',
      ['O local e a época', 'A marca da vara', 'A cor do barco'],
      0,
      'O que funciona em um pesqueiro pode mudar em outro.',
    ],
    [
      7,
      'Antes de usar uma isca artificial para o tucunaré, o que conferir?',
      [
        'O ranking de capturas',
        'Apenas a previsão do tempo',
        'As regras e os tamanhos permitidos',
      ],
      2,
      'Respeite as regras e os tamanhos permitidos em cada local.',
    ],
  ],
  [
    [
      1,
      'Qual destas espécies é híbrida?',
      ['Pacu', 'Tambacu', 'Pintado'],
      1,
      'O tambacu é um híbrido comum em pesqueiros.',
    ],
    [
      5,
      'O que levar para tentar um pacu?',
      ['Frutas e sementes', 'Só iscas metálicas', 'Apenas insetos'],
      0,
      'Frutas, sementes e massas são opções comuns.',
    ],
    [
      4,
      'Como escolher uma isca para matrinxã?',
      [
        'Usar sempre milho',
        'Evitar qualquer isca natural',
        'Conferir quais iscas são permitidas',
      ],
      2,
      'Iscas naturais e artificiais podem funcionar.',
    ],
  ],
  [
    [
      3,
      'Onde consultar as iscas permitidas para pintado?',
      ['No ranking', 'No próprio pesqueiro', 'Na previsão do tempo'],
      1,
      'Consulte o pesqueiro antes de preparar as iscas.',
    ],
    [
      6,
      'Quando usar isca artificial para traíra?',
      ['Quando o local permite', 'Mesmo se for proibida', 'Apenas em torneios'],
      0,
      'As regras variam conforme o local.',
    ],
    [
      8,
      'O que verificar antes de buscar uma pirarara?',
      [
        'Só o preço da entrada',
        'Só a distância',
        'Presença da espécie e regras de manejo',
      ],
      2,
      'É um peixe de couro de grande porte.',
    ],
    [
      9,
      'Qual peixe de grande porte aparece nesta ficha?',
      ['Pirarucu', 'Tilápia', 'Pacu'],
      0,
      'Confirme a presença do pirarucu antes da viagem.',
    ],
  ],
];
const features = [
  ['fish', 'Guia de peixes', 'Explore 10 espécies em 3 capítulos.'],
  ['pin', 'Pesqueiros', 'Pesquise por cidade e estado e abra no Maps.'],
  ['book', 'Meu diário', 'Registre suas pescarias neste aparelho.'],
  ['trophy', 'Ranking pessoal', 'Compare suas capturas por pesqueiro.'],
  ['spark', 'Rei Inteligente', 'Consulte orientações pré-definidas de pesca.'],
];
let audio;
function play(message, victory = false) {
  try {
    audio ||= new AudioContext();
    audio.resume();
    (victory ? [523, 659, 784, 1047] : [659, 880]).forEach((frequency, i) => {
      const note = audio.createOscillator(),
        gain = audio.createGain();
      const t = audio.currentTime + i * 0.105;
      note.frequency.value = frequency;
      gain.gain.setValueAtTime(0.065, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      note.connect(gain).connect(audio.destination);
      note.start(t);
      note.stop(t + 0.43);
    });
  } catch {}
  if (window.speechSynthesis && message) {
    speechSynthesis.cancel();
    const line = new SpeechSynthesisUtterance(message);
    line.lang = 'pt-BR';
    speechSynthesis.speak(line);
  }
}
function Celebration() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 42 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 37) % 100) + '%',
            animationDelay: (i % 9) * 0.09 + 's',
          }}
        />
      ))}
    </div>
  );
}
async function request(action, code, email) {
  const response = await fetch('/api/access', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, code, email }),
  });
  if (!response.headers.get('content-type')?.includes('application/json'))
    throw Error(
      'A compra precisa do servidor de pagamentos. Tente novamente mais tarde.',
    );
  const result = await response.json();
  if (!response.ok)
    throw Error(result.error || 'Não foi possível confirmar o acesso.');
  return result;
}
export default function Journey({ quiz }) {
  const [chapter, startChapter] = useState(0);
  const questions = chapters[chapter];
  const [email, setEmail] = useState('');
  const [step, change] = useState(quiz ? 'start' : 'restore');
  const [sound, toggle] = useState(false);
  const [index, setIndex] = useState(0);
  const [answer, select] = useState(null);
  const [score, setScore] = useState(0);
  const [busy, wait] = useState(false);
  const [error, report] = useState('');
  const [code, setCode] = useState('');
  const [id, title, options, right, tip] = questions[index];
  const fish = species[id];
  function go(page) {
    change(page);
    report('');
    window.scrollTo(0, 0);
  }
  async function pay(action, value) {
    wait(true);
    report('');
    try {
      const data = await request(action, value, email);

      if (data.access) {
        if (quiz && action === 'status') return location.replace('/');
        go(action === 'status' ? 'app' : 'paid');
        if (sound && action !== 'status') play('Acesso liberado!', true);
      }
    } catch (e) {
      if (action !== 'status') report(e.message);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    if (location.hash === '#acesso') go('restore');
    if (import.meta.env.VITE_KIRVANO_CHECKOUT_URL) pay('status');
  }, []);
  function checkout() {
    try {
      const url = new URL(import.meta.env.VITE_KIRVANO_CHECKOUT_URL);
      if (url.protocol !== 'https:') throw Error();
      location.assign(url.href);
    } catch {
      report('O link de pagamento da Kirvano ainda não está disponível.');
    }
  }
  if (step === 'app')
    return (
      <App
        guide={chapter > 0}
        onChapter={(n) => {
          startChapter(n);
          select(null);
          setScore(0);
          setIndex(0);
          go('quiz');
        }}
      />
    );
  const intro = step === 'start';
  return (
    <div className="journey">
      <header>
        <span className="wordmark" role="img" aria-label="Rei da Pesca" />
        <button
          className="quiet"
          onClick={() => {
            if (sound) window.speechSynthesis?.cancel();
            else play('Vamos pescar?');
            toggle(!sound);
          }}
          aria-pressed={sound}
        >
          {sound ? '♫ Som ligado' : '♫ Ativar som'}
        </button>
      </header>
      <main key={step + index} className={intro ? 'welcome' : ''}>
        {intro && (
          <div className="lake" aria-hidden="true">
            <div />
            {[12, 27, 44, 69, 82].map((n) => (
              <i
                key={n}
                style={{ left: n + '%', animationDelay: -n / 10 + 's' }}
              />
            ))}
          </div>
        )}
        <section>
          {intro && (
            <>
              <small>Capítulo 01 · Grátis</small>
              <h1>
                Domine a pesca
                <br />
                <em>isca por isca.</em>
              </h1>
              <p>
                Conheça três peixes, descubra o que usar e teste suas escolhas
                no guia do Rei da Pesca.
              </p>
              <button
                className="catch"
                onClick={() => {
                  go('quiz');
                  if (sound) play(title);
                }}
              >
                Começar grátis →
              </button>
              <aside>3 perguntas · Sem cadastro</aside>
            </>
          )}
          {step === 'quiz' && (
            <>
              {chapter > 0 && (
                <div>
                  <button className="quiet" onClick={() => go('app')}>
                    ← Voltar ao guia
                  </button>
                </div>
              )}
              <small>
                Capítulo 0{chapter + 1} · {index + 1} de {questions.length}
              </small>
              <progress
                value={index + (answer !== null ? 1 : 0)}
                max={questions.length}
              />
              <figure>
                <img src={fish.guideImage} alt={fish.name} />
                <b>{fish.name}</b>
              </figure>
              <p>{fish.description}</p>
              <h2>{title}</h2>
              {options.map((option, i) => (
                <button
                  key={option}
                  disabled={answer !== null}
                  className={
                    'choice ' +
                    (answer === null
                      ? ''
                      : i === right
                        ? 'hit'
                        : i === answer
                          ? 'miss'
                          : '')
                  }
                  onClick={() => {
                    select(i);
                    if (i === right) setScore(score + 1);
                    if (sound)
                      play((i === right ? 'Acertou! ' : 'Quase! ') + tip);
                  }}
                >
                  {answer !== null && i === right ? '✓ ' : ''}
                  {option}
                </button>
              ))}
              {answer !== null && (
                <div role="status" className="feedback">
                  <p>
                    <strong>{answer === right ? 'Acertou!' : 'Quase!'}</strong>{' '}
                    {tip}
                  </p>
                  <button
                    autoFocus
                    className="catch"
                    onClick={() => {
                      if (index === questions.length - 1) {
                        go('won');
                        if (sound) play('Parabéns! Capítulo concluído!', true);
                      } else {
                        select(null);
                        setIndex(index + 1);
                        if (sound) play(questions[index + 1][1]);
                        window.scrollTo(0, 0);
                      }
                    }}
                  >
                    {index === questions.length - 1
                      ? 'Concluir capítulo'
                      : 'Próximo peixe'}{' '}
                    →
                  </button>
                </div>
              )}
            </>
          )}
          {step === 'won' && (
            <>
              <Celebration />
              <div className="medal">
                <Icon name="trophy" size={54} />
              </div>
              <small>Capítulo 0{chapter + 1} · Concluído</small>
              <h1>Boa, pescador!</h1>
              <p>
                Você acertou {score} de {questions.length} perguntas.{' '}
                {chapter === 0
                  ? 'Ainda há sete espécies em mais dois capítulos.'
                  : 'Continue explorando o guia de espécies.'}
              </p>
              <button
                className="catch"
                onClick={() => go(chapter ? 'app' : 'offer')}
              >
                {chapter ? 'Voltar ao guia' : 'Ver o que vem a seguir'} →
              </button>
              <button
                className="quiet"
                onClick={() => {
                  setIndex(0);
                  select(null);
                  setScore(0);
                  go('quiz');
                }}
              >
                Refazer capítulo
              </button>
            </>
          )}
          {step === 'offer' && (
            <>
              <small>Acesso vitalício</small>
              <h1>Continue pescando.</h1>
              {features.map(([icon, name, detail]) => (
                <div className="benefit" key={name}>
                  <Icon name={icon} />
                  <div>
                    <b>{name}</b>
                    <aside>{detail}</aside>
                  </div>
                </div>
              ))}
              <p>
                Use pelo navegador ou adicione à tela inicial. Não precisa
                instalar.
              </p>
              <button
                disabled={busy}
                className="catch"
                onClick={() => checkout()}
              >
                {busy ? 'Aguarde…' : 'Desbloquear tudo por R$ 47'}
              </button>
              <aside>Pagamento único · Sem mensalidades</aside>
            </>
          )}
          {step === 'restore' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                pay('verify', code.trim());
              }}
            >
              <h2>{busy ? 'Confirmando pagamento…' : 'Recuperar acesso'}</h2>
              <p>Use o e-mail da compra e o código da venda na Kirvano.</p>
              <input
                aria-label="E-mail da compra"
                placeholder="E-mail da compra"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                aria-label="Código da venda"
                placeholder="Código da venda"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <button disabled={busy} className="catch">
                Verificar acesso
              </button>
            </form>
          )}
          {step === 'paid' && (
            <>
              <Celebration />
              <small>Pagamento confirmado</small>
              <h1>Tudo liberado!</h1>
              <p>
                Para entrar em outro navegador, use o e-mail e o código da venda
                na Kirvano.
              </p>
              <button className="catch" onClick={() => location.replace('/')}>
                Entrar no Rei da Pesca →
              </button>
            </>
          )}
          {error && <p role="alert">{error}</p>}
          {(intro || step === 'offer') && (
            <button
              disabled={busy}
              className="quiet"
              onClick={() => go('restore')}
            >
              Já comprei · Acessar
            </button>
          )}
          {step === 'restore' && !busy && (
            <button className="quiet" onClick={() => location.assign('/quiz')}>
              Voltar ao início
            </button>
          )}
        </section>
      </main>
    </div>
  );
}

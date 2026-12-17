import React, { useState, useEffect } from 'react';
import App, { species, Icon } from './App';
import './journey.css';

const chapters = [
  [
    [
      2,
      'As tilápias beliscam a massa e o anzol volta limpo. O que testar primeiro?',
      [
        'Descer a isca até o fundo',
        'Usar menos massa e deixar a ponta do anzol livre',
        'Aumentar a bola de massa para durar mais',
      ],
      1,
      'Uma porção menor facilita a fisgada quando a tilápia só belisca. Se a massa se soltar no arremesso, ajuste também a consistência.',
      'Tamanho da isca',
    ],
    [
      0,
      'Os tambaquis estão comendo ração na superfície. Sua isca está no fundo. O que mudar primeiro?',
      [
        'Regular a boia para apresentar a isca mais perto da superfície',
        'Trocar a massa por fruta e manter a profundidade',
        'Arremessar mais longe, ainda no fundo',
      ],
      0,
      'Os peixes mostraram onde estão comendo. Teste essa altura antes de mudar a isca. Assim você descobre se a profundidade fez diferença.',
      'Profundidade',
    ],
    [
      7,
      'Um tucunaré segue a artificial até a margem, mas vira sem atacar. Como testar se o ritmo é o problema?',
      [
        'Trocar por uma isca menor da mesma cor',
        'Mudar a cor e repetir o recolhimento',
        'Repetir o trajeto com pequenas pausas',
      ],
      2,
      'Uma pausa muda o ritmo e pode provocar o ataque. Mantenha a mesma isca e o mesmo trajeto para comparar as duas tentativas.',
      'Ritmo de recolhimento',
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
const checkoutUrl = import.meta.env.VITE_KIRVANO_CHECKOUT_URL;
const faq = [
  [
    'Estou começando. Vou conseguir acompanhar?',
    'Sim. Cada pergunta apresenta uma situação de pesca e explica a escolha sugerida, mesmo se você errar.',
  ],
  [
    'O que recebo além do quiz gratuito?',
    'Mais dois capítulos com sete espécies, o guia completo, a busca de pesqueiros, o diário, o ranking pessoal e as dicas do Rei Inteligente.',
  ],
  [
    'Vou pagar todo mês?',
    'Não. São R$ 47 uma única vez pelo acesso vitalício ao Rei da Pesca.',
  ],
  [
    'Preciso instalar? Posso trocar de celular?',
    'Use pelo navegador ou adicione à tela inicial. Para recuperar o acesso, use o e-mail e o código da venda. O diário e o ranking ficam no aparelho original.',
  ],
  [
    'Como recebo o acesso?',
    'Após a confirmação do pagamento na Kirvano, toque em “Já comprei” e informe o e-mail da compra e o código da venda.',
  ],
  [
    'Como funciona a garantia de 7 dias?',
    'Você pode solicitar o reembolso em até 7 dias após a compra. Localize o pedido na Kirvano e siga as instruções de reembolso.',
  ],
];
const features = [
  ['pin', 'Antes de sair · Onde pescar?', 'Busque pesqueiros por cidade e estado. Abra o endereço no Maps e consulte as iscas sugeridas no guia de 10 espécies.'],
  ['fish', 'Na beira da água · O que mudar?', 'A tilápia só belisca? Relembre o teste com menos massa no anzol. Consulte também as dicas do Rei Inteligente.'],
  ['book', 'Na volta · O que deu certo?', 'Anote no diário a isca, a profundidade e as capturas. Quando voltar ao mesmo lugar, você já sabe por onde começar.'],
  ['trophy', 'Na próxima saída · Vale voltar?', 'Confira no ranking pessoal em quais pesqueiros você registrou mais capturas.'],
];

function TripValue() {
  const [trips, setTrips] = useState(10);
  const average = (47 / trips).toLocaleString('pt-BR', {style:'currency',currency:'BRL'});
  return <div className="trip-value">
    <b>R$ 47 uma única vez</b>
    <p>Em quantas pescarias você usaria o app?</p>
    <div role="group" aria-label="Quantidade de pescarias">
      {[5,10,20].map(n=><button key={n} aria-pressed={trips===n} onClick={()=>setTrips(n)}>{n} vezes</button>)}
    </div>
    <p aria-live="polite"><strong>{average}</strong> por pescaria</p>
    <aside>É a média para {trips} saídas. O acesso é vitalício e não há cobrança por uso.</aside>
  </div>;
}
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
  const [answers, setAnswers] = useState([]);
  const answer = answers[index] ?? null;
  const score = questions.filter((q, i) => answers[i] === q[3]).length;
  const missed = questions.find((q, i) => answers[i] !== q[3]);
  const [previous, setPrevious] = useState('start');
  function back() {
    window.speechSynthesis?.cancel();
    if (step === 'restore')
      return quiz ? go(previous) : location.assign('/quiz');
    if (step === 'offer') return go('won');
    if (step === 'won') return go('quiz');
    if (index > 0) {
      setIndex(index - 1);
      window.scrollTo(0, 0);
    } else go(chapter ? 'app' : 'start');
  }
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

          setAnswers([]);
          setIndex(0);
          go('quiz');
        }}
      />
    );
  const intro = step === 'start';
  return (
    <div className="journey">
      <header>
        {!intro && step !== 'paid' && (
          <button className="back" onClick={back}>
            ← Voltar
          </button>
        )}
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
                O peixe não fisga.
                <br />
                <em>E agora?</em>
              </h1>
              <p>
                Você trocaria a isca, a profundidade ou o jeito de recolher?
                Teste suas escolhas em três situações de pesca.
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
              {chapter > 0 && <p>{fish.description}</p>}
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
                    setAnswers([...answers.slice(0, index), i]);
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
                        if (sound) play(chapter ? 'Parabéns! Capítulo concluído!' : 'Agora você sabe o que testar no próximo arremesso.', true);
                      } else {
                        setIndex(index + 1);
                        if (sound) play(questions[index + 1][1]);
                        window.scrollTo(0, 0);
                      }
                    }}
                  >
                    {index === questions.length - 1
                      ? (chapter ? 'Concluir capítulo' : 'Ver meu resultado')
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
              <div className="medal" style={chapter ? undefined : {margin: "0 auto 10px"}}>
                <Icon name="trophy" size={54} />
              </div>
              {chapter === 0 ? (
                <>
                  <small>Seu resultado · {score} de {questions.length}</small>
                  <h1>O peixe parou de bater. <em>O que mudar primeiro?</em></h1>
                  <p>
                    Trocar de isca, de ponto e de profundidade ao mesmo tempo
                    pode custar uma manhã inteira sem você descobrir o que fez diferença.
                  </p>
                  <div className="recap">
                    <b>{missed ? 'Na próxima saída · ' + missed[5] : 'Você leu bem os sinais dos peixes'}</b>
                    <p>{missed
                      ? missed[4]
                      : 'Agora leve esse olhar para a água. Mude uma coisa por vez e observe a reação do peixe antes do próximo ajuste.'}</p>
                  </div>
                  <p>
                    Com o <strong>Rei da Pesca</strong>, consulte as dicas da espécie
                    na beira da água e anote no diário o ajuste que funcionou.
                    Quando voltar àquele ponto, você já sabe por onde começar.
                  </p>
                  <button className="catch" onClick={() => go('offer')}>
                    Quero levar o guia para a pescaria →
                  </button>
                  <aside>Acesso vitalício · R$ 47 uma única vez</aside>
                </>
              ) : (
                <>
                  <small>Capítulo 0{chapter + 1} · Concluído</small>
                  <h1>{score === questions.length ? 'Mandou bem!' : 'Teste na próxima pescaria'}</h1>
                  <p>Você acertou {score} de {questions.length} perguntas. Continue explorando o guia de espécies.</p>
                  <button className="catch" onClick={() => go('app')}>Voltar ao guia →</button>
                  <button className="quiet" onClick={() => {
                    setIndex(0);
                    setAnswers([]);
                    go('quiz');
                  }}>Refazer capítulo</button>
                </>
              )}
            </>
          )}
          {step === 'offer' && (
            <>
              <small>Acesso vitalício</small>
              <h1>
                Qual isca funcionou <em>da última vez?</em>
              </h1>
              <p>Você lembra do peixe que pegou. E da isca, da profundidade e do lugar? Com o Rei da Pesca, cada saída deixa pistas para a próxima.</p>
              {features.map(([icon, name, detail]) => (
                <div className="benefit" key={name}>
                  <Icon name={icon} />
                  <div>
                    <b>{name}</b>
                    <aside>{detail}</aside>
                  </div>
                </div>
              ))}
              <TripValue />
              <div className="guarantee">
                <div>
                  7<span>DIAS</span>
                </div>
                <div>
                  <b>Garantia de 7 dias</b>
                  <aside>
                    Experimente o app. Se preferir, peça o reembolso nesse
                    prazo.
                  </aside>
                </div>
              </div>
              <p>
                Use pelo navegador ou adicione à tela inicial. Não precisa
                instalar.
              </p>
              <div className="faq">
                <h2>Perguntas frequentes</h2>
                {faq.map(([q, a]) => (
                  <details key={q}>
                    <summary>{q}</summary>
                    <p>{a}</p>
                  </details>
                ))}
              </div>
              <div className="purchase">
                <aside>
                  Pagamento único · Acesso vitalício · Sem mensalidade
                </aside>
                {checkoutUrl ? (
                  <button disabled={busy} className="catch" onClick={checkout}>
                    Quero o Rei da Pesca por R$ 47 →
                  </button>
                ) : (
                  <div className="previewPrice">
                    <strong>R$ 47</strong> · Vendas em breve
                  </div>
                )}
              </div>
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
              onClick={() => {
                setPrevious(step);
                go('restore');
              }}
            >
              Já comprei · Acessar
            </button>
          )}
        </section>
      </main>
    </div>
  );
}

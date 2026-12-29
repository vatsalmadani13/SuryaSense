import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconMessageCircle, IconSend2, IconX } from '@tabler/icons-react';
import { askQuestion } from '../utils/chat';
import Logo from './Logo';
import { crore, margin } from '../data/companies';
import './Chatbot.css';

const EXAMPLES = [
  'Compare Waaree and Adani',
  'Which company has the most complaints?',
  'Which cable should I use?',
  '3 kW ka kitna kharcha hoga?',
];

// Companies side by side. Panel makers and cable makers have different last rows.
function CompareTable({ companies }) {
  const rows = [
    ['Sales, FY26', (c) => crore(c.sales)],
    ['Profit', (c) => crore(c.profit)],
    ['Profit from sales', margin],
    [companies[0].kind === 'panel' ? 'Price' : '4 sq mm cable', (c) => c.price],
    ...(companies[0].kind === 'panel'
      ? [
          ['Lab test badges', (c) => c.badges],
          ['Warranty', (c) => c.warranty],
        ]
      : []),
    ['Complaints reported', (c) => c.complaints],
  ];
  return (
    <>
      <div className="chatbot-table">
        <table>
          <thead>
            <tr>
              <td />
              {companies.map((c) => (
                <th key={c.id}>{c.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, show]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {companies.map((c) => (
                  <td key={c.id}>{show(c)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {companies.map((c) => (
        <p className="small" key={c.id}>
          <b>{c.name}:</b> {c.salesNote}. {c.complaintsNote}
        </p>
      ))}
    </>
  );
}

function Answer({ answer, close }) {
  if (answer.compare) return <CompareTable companies={answer.compare} />;
  return (
    <>
      <p>{answer.text}</p>
      {answer.link && (
        <p>
          <Link to={answer.link[0]} onClick={close}>
            {answer.link[1]}
          </Link>
        </p>
      )}
      {answer.source && (
        <p className="small">
          Source:{' '}
          {answer.url ? (
            <a href={answer.url} target="_blank" rel="noopener noreferrer">
              {answer.source}
            </a>
          ) : (
            answer.source
          )}
        </p>
      )}
    </>
  );
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [chat, setChat] = useState([]); // [{ question, answer }]
  const input = useRef(null);
  const lastQuestion = useRef(null);
  const openButton = useRef(null);

  useEffect(() => {
    if (open) input.current.focus();
  }, [open]);

  // Bring the newest question to the top of the chat box.
  useEffect(() => {
    lastQuestion.current?.scrollIntoView({ block: 'start' });
  }, [chat]);

  const close = () => {
    setOpen(false);
    openButton.current?.focus();
  };

  const ask = async (question) => {
    if (!question.trim()) return;
    setText('');
    const answer = await askQuestion(question);
    setChat((old) => [...old, { question, answer }]);
  };

  return (
    <div className="chatbot">
      {open && (
        <section
          className="chatbot-box"
          role="dialog"
          aria-label="Ask SuryaSense"
          onKeyDown={(e) => e.key === 'Escape' && close()}
        >
          <header>
            <h2>
              <Logo size={28} />
              Ask SuryaSense
            </h2>
            <button type="button" aria-label="Close chat" onClick={close}>
              <IconX size={20} aria-hidden="true" />
            </button>
          </header>

          <div className="chatbot-messages" aria-live="polite">
            <p>Ask about prices, subsidy, panel brands, cables or complaints.</p>
            {chat.map((item, i) => (
              <div key={i} ref={i === chat.length - 1 ? lastQuestion : null}>
                <p className="chatbot-question">{item.question}</p>
                <div className="chatbot-answer">
                  <Answer answer={item.answer} close={close} />
                </div>
              </div>
            ))}
            {chat.length === 0 && (
              <div className="chatbot-examples">
                {EXAMPLES.map((example) => (
                  <button type="button" key={example} onClick={() => ask(example)}>
                    {example}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(text);
            }}
          >
            <input
              ref={input}
              type="text"
              aria-label="Your question"
              placeholder="Type in English or Hinglish"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button className="button" aria-label="Send">
              <IconSend2 size={20} aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
      <button
        ref={openButton}
        type="button"
        className="chatbot-open"
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <IconMessageCircle size={22} aria-hidden="true" />
        Ask
      </button>
    </div>
  );
}

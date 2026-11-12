import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ChevronDown, RotateCcw, Send } from 'lucide-react';
import { Button, Card, Chip, PageHeader, useToast } from '../../components/ui';
import { cn } from '../../lib/cn';
import { faqItems, faqOnly, tips } from '../../data/faq';
import { useAppStore } from '../../store/useAppStore';
import { useDepositSession } from '../deposit/depositSession';
import { matchFaq } from './matchFaq';

interface ChatMessage {
  id: number;
  from: 'assistant' | 'user';
  text: string;
  suggestions?: string[];
}

let nextMessageId = 0;

function createMessage(from: ChatMessage['from'], text: string, suggestions?: string[]): ChatMessage {
  nextMessageId += 1;
  return { id: nextMessageId, from, text, suggestions };
}

const FALLBACK_TEXT =
  'Daar heb ik geen antwoord op. Probeer je vraag anders te stellen, of kies een van deze vragen.';

const quickQuestions = faqOnly.map((item) => item.question);
const fallbackSuggestions = quickQuestions.slice(0, 3);

function replyTo(question: string): { text: string; suggestions?: string[] } {
  const match = matchFaq(question, faqItems);
  if (match) return { text: match.answer };
  return { text: FALLBACK_TEXT, suggestions: fallbackSuggestions };
}

const chipClass =
  'inline-flex min-h-11 items-center rounded-full border border-primary-600 bg-surface px-4 py-2 text-left text-small font-semibold text-primary-600 transition-colors duration-150 hover:bg-primary-600/10 active:bg-primary-600/15';

/** Hulppagina: chat met vaste antwoorden, FAQ, tips, contact (demo) en demo-reset. */
export default function HelpPage() {
  const resetDemo = useAppStore((s) => s.resetDemo);
  const toast = useToast();

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createMessage(
      'assistant',
      'Hoi! Ik beantwoord vragen over inleveren, saldo, punten en goede doelen. Typ je vraag of kies een snelle vraag.',
    ),
  ]);
  const [draft, setDraft] = useState('');
  const logRef = useRef<HTMLDivElement>(null);

  // Houd de nieuwste berichten in beeld binnen het chatvenster (niet de hele pagina).
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages]);

  function sendQuestion(raw: string) {
    const question = raw.trim();
    if (!question) return;
    const reply = replyTo(question);
    const userMessage = createMessage('user', question);
    const botMessage = createMessage('assistant', reply.text, reply.suggestions);
    setMessages((prev) => [...prev, userMessage, botMessage]);
    setDraft('');
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Hoe kunnen we helpen?"
        description="Stel een vraag, of bekijk de veelgestelde vragen en tips."
      />

      <section aria-labelledby="help-chat-title" className="flex flex-col gap-3">
        <h3 id="help-chat-title" className="text-lg font-bold text-primary">
          Chat met de assistent
        </h3>
        <Card as="div" padded className="flex flex-col gap-4">
          <div
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-label="Gesprek met de assistent"
            className="flex h-80 flex-col gap-3 overflow-y-auto pr-1"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex flex-col gap-2',
                  message.from === 'user' ? 'items-end' : 'items-start',
                )}
              >
                <p
                  className={cn(
                    'max-w-[85%] rounded-card px-3 py-2',
                    message.from === 'user'
                      ? 'bg-primary-600 text-white'
                      : 'border border-line bg-bg text-ink',
                  )}
                >
                  <span className="sr-only">{message.from === 'user' ? 'Jij: ' : 'Assistent: '}</span>
                  {message.text}
                </p>
                {message.suggestions && (
                  <div className="flex max-w-[95%] flex-wrap gap-2">
                    {message.suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        className={chipClass}
                        onClick={() => sendQuestion(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-small text-muted">Snelle vragen</p>
            <div className="flex flex-wrap gap-2">
              {quickQuestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  className={chipClass}
                  onClick={() => sendQuestion(question)}
                >
                  {question}
                </button>
              ))}
            </div>
          </div>

          <form
            className="flex flex-col gap-2"
            onSubmit={(event: FormEvent<HTMLFormElement>) => {
              event.preventDefault();
              sendQuestion(draft);
            }}
          >
            <label htmlFor="help-question" className="text-small font-semibold text-ink">
              Stel je vraag
            </label>
            <div className="flex gap-2">
              <input
                id="help-question"
                type="text"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Bijv. hoeveel krijg ik per blikje?"
                autoComplete="off"
                enterKeyHint="send"
                className="min-h-12 min-w-0 flex-1 rounded-button border border-line bg-surface px-3 text-ink placeholder:text-muted"
              />
              <Button
                type="submit"
                disabled={!draft.trim()}
                icon={<Send size={18} aria-hidden />}
              >
                Verstuur
              </Button>
            </div>
          </form>
        </Card>
      </section>

      <section aria-labelledby="help-faq-title" className="flex flex-col gap-3">
        <h3 id="help-faq-title" className="text-lg font-bold text-primary">
          Veelgestelde vragen
        </h3>
        <Card padded={false} className="overflow-hidden">
          {faqOnly.map((item) => (
            <details
              key={item.id}
              className="group border-t border-line first:border-t-0"
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <ChevronDown
                  size={20}
                  aria-hidden
                  className="shrink-0 text-primary-600 transition-transform duration-150 group-open:rotate-180"
                />
              </summary>
              <p className="px-4 pb-4 text-ink">{item.answer}</p>
            </details>
          ))}
        </Card>
      </section>

      <section aria-labelledby="help-tips-title" className="flex flex-col gap-3">
        <h3 id="help-tips-title" className="text-lg font-bold text-primary">
          Tips en tricks
        </h3>
        <Card>
          <ul className="flex flex-col divide-y divide-line">
            {tips.map((tip) => (
              <li key={tip.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
                <h4 className="font-semibold text-ink">{tip.question}</h4>
                <p className="text-small text-ink">{tip.answer}</p>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section aria-labelledby="help-contact-title" className="flex flex-col gap-3">
        <h3 id="help-contact-title" className="text-lg font-bold text-primary">
          Contact
        </h3>
        <Card className="flex flex-col gap-3">
          <div>
            <Chip tone="info">Demo: verzonnen gegevens</Chip>
          </div>
          <dl className="flex flex-col gap-2">
            <div>
              <dt className="text-small text-muted">E-mail</dt>
              <dd className="font-semibold text-ink">hulp@statiegeld-demo.example</dd>
            </div>
            <div>
              <dt className="text-small text-muted">Telefoon</dt>
              <dd className="font-semibold text-ink">06 1234 5678</dd>
            </div>
          </dl>
          <p className="text-small text-muted">
            Deze gegevens zijn niet bereikbaar. In de demo wordt niemand gebeld of gemaild.
          </p>
        </Card>
      </section>

      <Card className="flex flex-col gap-3">
        <p className="text-ink">
          Zet alle gegevens van de demo terug naar de startdata: saldo, punten, transacties, spaardoel
          en reviews. Dit kun je niet ongedaan maken.
        </p>
        <Button
          variant="secondary"
          fullWidth
          icon={<RotateCcw size={20} aria-hidden />}
          onClick={() => {
            resetDemo();
            // Ook een lopende of afgeronde inlever-sessie (sessionStorage) wissen.
            useDepositSession.setState({ session: null });
            toast('Demo is teruggezet naar de startdata.');
          }}
        >
          Demo resetten
        </Button>
      </Card>
    </div>
  );
}

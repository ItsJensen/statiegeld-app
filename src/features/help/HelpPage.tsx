import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ChevronDown, Info, Lightbulb, Mail, Phone, RotateCcw, Send } from 'lucide-react';
import { Chip, Group, ListRow, SectionTitle, inputClassName, useToast } from '../../components/ui';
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

// Snelkeuze als pil van fill, minimaal 44 px hoog. Geen Chip-kit: die is alleen een label.
const pillClass =
  'inline-flex min-h-11 items-center rounded-full bg-fill px-4 py-2 text-left text-[15px] font-semibold text-ink transition-colors duration-150 hover:bg-fill-2 active:bg-fill-2';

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
    <div className="flex flex-col gap-8">
      <p className="text-[15px] text-muted">
        Stel een vraag, of bekijk de veelgestelde vragen en tips.
      </p>

      <section aria-label="Chat met de assistent" className="flex flex-col gap-3">
        <SectionTitle>Chat met de assistent</SectionTitle>
        <div className="flex flex-col gap-4">
          <div
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-label="Gesprek met de assistent"
            className="flex h-80 flex-col gap-3 overflow-y-auto"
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
                    'max-w-[85%] rounded-card px-4 py-2.5',
                    message.from === 'user' ? 'bg-ink text-white' : 'bg-fill text-ink',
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
                        className={pillClass}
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
            <p className="text-[13px] font-medium text-muted">Snelle vragen</p>
            <div className="flex flex-wrap gap-2">
              {quickQuestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  className={pillClass}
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
            <label htmlFor="help-question" className="text-[15px] font-semibold text-ink">
              Stel je vraag
            </label>
            <div className="flex items-center gap-2">
              <input
                id="help-question"
                type="text"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Bijv. hoeveel krijg ik per blikje?"
                autoComplete="off"
                enterKeyHint="send"
                className={cn(inputClassName, 'min-w-0 flex-1')}
              />
              <button
                type="submit"
                aria-label="Verstuur"
                disabled={!draft.trim()}
                className="inline-flex size-13 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-[background-color,transform] duration-150 ease-(--ease-soft) hover:bg-accent-700 active:scale-[0.96] disabled:bg-fill-2 disabled:text-muted"
              >
                <Send size={20} aria-hidden />
              </button>
            </div>
          </form>
        </div>
      </section>

      <section aria-label="Veelgestelde vragen" className="flex flex-col gap-3">
        <SectionTitle>Veelgestelde vragen</SectionTitle>
        <Group padded={false}>
          {faqOnly.map((item) => (
            <details key={item.id} className="list-row group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 text-[17px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <ChevronDown
                  size={20}
                  aria-hidden
                  className="shrink-0 text-muted transition-transform duration-150 group-open:rotate-180"
                />
              </summary>
              <p className="px-4 pb-4 text-ink">{item.answer}</p>
            </details>
          ))}
        </Group>
      </section>

      <section aria-label="Tips en tricks" className="flex flex-col gap-3">
        <SectionTitle>Tips en tricks</SectionTitle>
        <Group as="ul" padded={false}>
          {tips.map((tip) => (
            <ListRow
              key={tip.id}
              as="li"
              icon={<Lightbulb size={20} aria-hidden />}
              title={tip.question}
              subtitle={tip.answer}
            />
          ))}
        </Group>
      </section>

      <section aria-label="Contact" className="flex flex-col gap-3">
        <SectionTitle
          action={
            <Chip tone="info" icon={<Info size={16} aria-hidden />}>
              Demo: verzonnen gegevens
            </Chip>
          }
        >
          Contact
        </SectionTitle>
        <Group as="ul" padded={false}>
          <ListRow
            as="li"
            icon={<Mail size={20} aria-hidden />}
            title="hulp@statiegeld-demo.example"
            subtitle="E-mail"
          />
          <ListRow
            as="li"
            icon={<Phone size={20} aria-hidden />}
            title="06 1234 5678"
            subtitle="Telefoon"
          />
        </Group>
        <p className="text-[15px] text-muted">
          Deze gegevens zijn niet bereikbaar. In de demo wordt niemand gebeld of gemaild.
        </p>
      </section>

      <section aria-label="Demo resetten" className="flex flex-col gap-3">
        <p className="text-[15px] text-muted">
          Zet alle gegevens van de demo terug naar de startdata: saldo, punten, transacties, spaardoel
          en reviews. Dit kun je niet ongedaan maken.
        </p>
        <button
          type="button"
          onClick={() => {
            resetDemo();
            // Ook een lopende of afgeronde inlever-sessie (sessionStorage) wissen.
            useDepositSession.setState({ session: null });
            toast('Demo is teruggezet naar de startdata.');
          }}
          className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-button text-[17px] font-semibold text-danger-700 transition-colors duration-150 hover:bg-fill active:bg-fill-2"
        >
          <RotateCcw size={20} aria-hidden />
          Demo resetten
        </button>
      </section>
    </div>
  );
}

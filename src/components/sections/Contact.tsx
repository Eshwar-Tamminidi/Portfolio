import { glassLight } from '../ui/glass-light';
import { useRef, useState } from 'react';
import {
  ArrowRight,
  CornerDownLeft,
  Delete,
  Keyboard,
  Mail,
  Send,
  ArrowBigUp as Shift,
  Space,
} from 'lucide-react';
import { email } from './Footer';

type Field = HTMLInputElement | HTMLTextAreaElement;
const rows = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Backspace'],
  [...'qwertyuiop'],
  [...'asdfghjkl', 'Enter'],
  ['Shift', ...'zxcvbnm', ',', '.', '?'],
  ['@', '-', 'Space', '_', 'Next'],
];
const symbols: Record<string, string> = {
  '1': '!',
  '2': '@',
  '3': '#',
  '4': '$',
  '5': '%',
  '6': '^',
  '7': '&',
  '8': '*',
  '9': '(',
  '0': ')',
  ',': ';',
  '.': ':',
  '?': '/',
  '-': '+',
  _: "'",
};
const icons: Record<string, React.ReactNode> = {
  Backspace: <Delete />,
  Enter: <CornerDownLeft />,
  Shift: <Shift />,
  Space: <Space />,
  Next: <ArrowRight />,
};
export function Contact() {
  const form = useRef<HTMLFormElement>(null);
  const field = useRef<Field | null>(null);
  const [show, setShow] = useState(() => !matchMedia('(pointer: coarse), (max-width: 740px)').matches);
  const [shift, setShift] = useState(false);
  const [pressed, setPressed] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'error' | 'sent'>('idle');
  const busy = status === 'sending';
  const label = (key: string) =>
    shift ? (symbols[key] ?? (key.length === 1 ? key.toUpperCase() : key)) : key;
  const mode = show ? 'none' : undefined;
  function press(key: string) {
    const inputs = Array.from(form.current!.querySelectorAll<Field>('fieldset input,textarea'));
    const target = field.current ?? inputs[0];
    target.focus({ preventScroll: true });
    if (key === 'Shift') {
      setShift(!shift);
      return;
    }
    if (key === 'Next' || (key === 'Enter' && target.tagName !== 'TEXTAREA')) {
      inputs[(inputs.indexOf(target) + 1) % inputs.length].focus({ preventScroll: show });
      return;
    }
    let start = target.selectionStart ?? 0;
    const end = target.selectionEnd ?? start;
    if (key === 'Backspace' && start === end) {
      start -= Array.from(target.value.slice(0, start)).at(-1)?.length ?? 0;
    }
    const insert =
      key === 'Backspace' ? '' : key === 'Space' ? ' ' : key === 'Enter' ? '\n' : label(key);
    if (target.value.length + insert.length - (end - start) > target.maxLength) return;
    target.setRangeText(insert, start, end, 'end');
    target.dispatchEvent(new Event('input', { bubbles: true }));
    if (target.selectionEnd === target.value.length) target.scrollTop = target.scrollHeight;
    setShift(false);
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    data.set('_captcha', 'false');
    data.set('_subject', String(data.get('subject')).replace(/[\r\n]/g, ' '));
    setStatus('sending');
    try {
      const response = await fetch('https://formsubmit.co/ajax/' + email, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
        signal: AbortSignal.timeout(20000),
      });
      const result = await response.json();
      if (!response.ok || String(result.success) !== 'true') throw new Error('Submission not accepted');
      form.current?.reset();
      field.current = null;
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }
  return (
    <section id="contact" className="wrap chapter reveal">
      <div className="contact-title">
        <div>
          <p className="label">Contact</p>
          <h2>
            Let’s talk<span>.</span>
          </h2>
        </div>
        <a className="link" href={'mailto:' + email}>
          <Mail size={18} />
          {email}
        </a>
      </div>
      <form
        onSubmit={submit}
        ref={form}
        onFocus={(e) => {
          if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
            field.current = e.target;
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && e.target instanceof HTMLInputElement && !e.nativeEvent.isComposing) {
            e.preventDefault();
            press('Next');
          }
          if (show) setPressed(e.key === ' ' ? 'Space' : e.key === 'Tab' ? 'Next' : e.key);
        }}
        onKeyUp={() => setPressed('')}
        onBlur={() => setPressed('')}
        onInput={(e) => {
          (e.target as Field).setCustomValidity(
            (e.target as Field).value.trim() ? '' : 'Enter a value.',
          );
          setStatus('idle');
        }}
      >
        <input hidden type="text" autoComplete="off" tabIndex={-1} name="_honey" />
        <div className="enquiry glass" {...glassLight}>
          <fieldset disabled={busy}>
            <label>
              Your name
              <input
                name="name"
                autoComplete="name"
                inputMode={mode}
                enterKeyHint="next"
                required
                maxLength={100}
                placeholder="Name"
              />
            </label>
            <label>
              Email address
              <input
                name="email"
                inputMode={mode ?? 'email'}
                enterKeyHint="next"
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="email"
                pattern="[^\s@]+@[^\s@]+\.[^\s@]+"
                title="Enter a valid email address"
                required
                maxLength={254}
                placeholder="you@example.com"
              />
            </label>
            <label>
              Subject
              <input
                name="subject"
                enterKeyHint="next"
                inputMode={mode}
                required
                maxLength={160}
                placeholder="What’s on your mind?"
              />
            </label>
            <label>
              Message
              <textarea
                name="message"
                inputMode={mode}
                required
                maxLength={5000}
                rows={4}
                placeholder="Tell me a little about your project or opportunity…"
              />
            </label>
          </fieldset>
          <div className="send-row">
            <button
              className="keyboard-toggle"
              type="button"
              aria-expanded={show}
              aria-controls="keyboard"
              onClick={() => setShow(!show)}
            >
              <Keyboard />
              {show ? 'Hide' : 'Show'} keyboard
            </button>
            <button className="primary pill" type="submit" disabled={busy}>
              {busy ? 'Sending…' : 'Send message'}
              <Send />
            </button>
          </div>
          <p role="status">
            {status === 'sent'
              ? 'Thanks! Your message was submitted.'
              : status === 'error'
                ? 'I couldn’t confirm your submission. Please try again or email me directly.'
                : ''}
          </p>
        </div>
        {show && (
          <div className="keyboard" id="keyboard" role="group" aria-label="On-screen keyboard">
            {rows.map((row, i) => (
              <div className="key-row" key={i}>
                {row.map((k) => (
                  <button
                    type="button"
                    key={k}
                    disabled={busy}
                    aria-label={label(k)}
                    title={label(k)}
                    aria-pressed={k === 'Shift' ? shift : undefined}
                    className={
                      (icons[k] ? 'special ' : '') +
                      (k === 'Space' ? 'space ' : '') +
                      (pressed && pressed.toLowerCase() === k.toLowerCase() ? 'pressed' : '')
                    }
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => press(k)}
                  >
                    {icons[k] ?? label(k)}
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
      </form>
    </section>
  );
}

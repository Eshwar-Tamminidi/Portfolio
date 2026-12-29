import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  ExternalLink,
  LayoutGrid,
  GalleryHorizontalEnd,
  Search,
  X,
} from 'lucide-react';
import { certificates, type Certificate } from '../../data/certificates';
import { glassLight } from '../ui/glass-light';
import './certificates.css';

const categories = ['All', ...new Set(certificates.map((c) => c.category))];
const preview = (cert: Certificate) => `/assets/credentials/${cert.id}.webp`;
const thumbnail = (cert: Certificate) => `/assets/credentials/${cert.id}-thumb.webp`;

// Open with the Google Cloud certificate and keep the gallery circular.
const first = Math.max(
  0,
  certificates.findIndex((c) => c.id === 'gen-ai-google-cloud'),
);
const collection = [...certificates.slice(first), ...certificates.slice(0, first)];
const count = collection.length;
const wrap = (n: number) => (n + count) % count;

function useCertificateSwipe(move: (direction: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart(event: React.TouchEvent) {
      const t = event.touches[0];
      start.current = event.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
    },
    onTouchCancel() {
      start.current = null;
    },
    onTouchEnd(event: React.TouchEvent) {
      if (!start.current) return;
      const t = event.changedTouches[0];
      const dx = t.clientX - start.current.x;
      const dy = t.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) > Math.max(35, 1.5 * Math.abs(dy))) move(dx < 0 ? 1 : -1);
    },
  };
}

function Showcase({
  position,
  select,
  open,
}: {
  position: number;
  select: (index: number) => void;
  open: (index: number) => void;
}) {
  const current = collection[position];
  const move = (dir: number) => select(wrap(position + dir));
  const swipe = useCertificateSwipe(move);

  return (
    <div
      className="showcase"
      role="group"
      aria-roledescription="carousel"
      aria-label="Certificates"
      onKeyDown={(event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const next = wrap(position + (event.key === 'ArrowLeft' ? -1 : 1));
        if (document.activeElement?.classList.contains('cert-frame')) {
          event.currentTarget
            .querySelector<HTMLButtonElement>(`[data-index="${next}"]`)
            ?.focus({ preventScroll: true });
        }
        select(next);
      }}
    >
      <div className="cert-stage" {...swipe}>
        {collection.map((cert, i) => {
          // One hidden frame at each edge lets a new card enter as the old one leaves.
          const offset = wrap(i - position + Math.floor(count / 2)) - Math.floor(count / 2);
          if (Math.abs(offset) > 3) return null;
          const front = offset === 0;
          return (
            <button
              className="cert-frame"
              key={cert.id}
              data-index={i}
              data-offset={offset}
              aria-label={`${front ? 'Enlarge' : 'Show'} ${cert.title}`}
              aria-haspopup={front ? 'dialog' : undefined}
              aria-hidden={Math.abs(offset) > 2}
              tabIndex={front ? 0 : -1}
              onClick={() => (front ? open(i) : select(i))}
              {...glassLight}
            >
              <span className="cert-pane">
                <img src={thumbnail(cert)} loading="lazy" alt="" draggable={false} />
                {front && (
                  <img
                    src={preview(cert)}
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    alt=""
                    draggable={false}
                    onError={(event) => { event.currentTarget.hidden = true; }}
                  />
                )}
              </span>
              {front && (
                <span className="cert-expand">
                  <Expand size={17} />
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="cert-controls">
        <button className="glass circle" aria-label="Previous certificate" onClick={() => move(-1)}>
          <ChevronLeft />
        </button>
        <div aria-live="polite" aria-atomic="true" className="cert-caption">
          <div key={current.id}>
            <h3>{current.title}</h3>
            <p>
              {current.issuer} <span>·</span> {current.date}
            </p>
          </div>
        </div>
        <button className="glass circle" aria-label="Next certificate" onClick={() => move(1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="cert-progress" aria-hidden="true">
        <span>{String(position + 1).padStart(2, '0')}</span>
        <div>
          {collection.map((cert, i) => (
            <i key={cert.id} className={position === i ? 'current' : ''} />
          ))}
        </div>
        <span>{count}</span>
      </div>
    </div>
  );
}

export default function Gallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [position, setPosition] = useState(0);
  const [grid, setGrid] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const search = query.trim().toLowerCase();
  const filtered = grid && (!!search || category !== 'All');
  const matches = !filtered
    ? collection
    : collection.filter(
        (c) =>
          (category === 'All' || c.category === category) &&
          [c.title, c.issuer, c.date, c.category, ...c.tags]
            .join(' ')
            .toLowerCase()
            .includes(search),
      );
  const active = index === null ? null : matches[index];
  const open = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
    dialog.current?.scrollTo({ top: 0 });
  };
  const turn = (dir: number) => {
    if (index !== null) {
      const next = (index + matches.length + dir) % matches.length;
      setIndex(next);
      if (!grid) setPosition(next);
    }
  };

  const swipe = useCertificateSwipe(turn);

  return (
    <>
      <div className="cert-heading">
        <div>
          <p className="label">Credentials</p>
          <h2 id="cert-title">
            Certifications<span>.</span>
          </h2>
        </div>
        <button
          className="cert-toggle pill glass"
          aria-controls="certificate-list"
          aria-expanded={grid}
          onClick={() => setGrid(!grid)}
        >
          {grid ? (
            <>
              <GalleryHorizontalEnd />
              Gallery
            </>
          ) : (
            <>
              <LayoutGrid />
              View all {count}
            </>
          )}
        </button>
      </div>
      <div id="certificate-list">
        {grid ? (
          <>
            <div className="filters">
              <div className="cert-search">
                <Search aria-hidden="true" size={18} />
                <input
                  type="search"
                  aria-label="Search certificates"
                  placeholder="Search certificates"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <select
                aria-label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All fields' : c}
                  </option>
                ))}
              </select>
            </div>
            {filtered && (
              <div className="filter-status">
                <span role="status">
                  {matches.length
                    ? `${matches.length} of ${count} certificates`
                    : 'No matching certificates'}
                </span>
                <button
                  className="link"
                  onClick={() => {
                    setQuery('');
                    setCategory('All');
                  }}
                >
                  Reset filters
                </button>
              </div>
            )}
            <div className="cert-list">
              {matches.map((cert, i) => (
                <button
                  key={cert.id}
                  className="cert-row glass"
                  {...glassLight}
                  aria-haspopup="dialog"
                  onClick={() => open(i)}
                >
                  <img loading="lazy" src={thumbnail(cert)} alt="" />
                  <strong>{cert.title}</strong>
                  <small>
                    {cert.issuer} · {cert.date}
                  </small>
                </button>
              ))}
            </div>
          </>
        ) : (
          <Showcase position={position} select={setPosition} open={open} />
        )}
      </div>
      <dialog
        className="viewer"
        ref={dialog}
        aria-label="Certificate preview"
        onClose={() => {
          setIndex(null);
          if (!grid)
            document
              .querySelector<HTMLButtonElement>('.cert-frame[data-offset="0"]')
              ?.focus({ preventScroll: true });
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') turn(-1);
          if (e.key === 'ArrowRight') turn(1);
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <article>
          <div>
            <strong aria-live="polite">{active?.title}</strong>
            <button
              className="circle"
              aria-label="Close preview"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          {active && <img key={active.id} src={preview(active)} alt={active.title} {...swipe} />}
          <div>
            <button
              className="circle glass"
              aria-label="Previous"
              disabled={matches.length < 2}
              onClick={() => turn(-1)}
            >
              <ArrowLeft />
            </button>
            <span>
              {(index ?? 0) + 1} / {matches.length}
            </span>
            <button
              className="circle glass"
              aria-label="Next"
              disabled={matches.length < 2}
              onClick={() => turn(1)}
            >
              <ArrowRight />
            </button>
            {active && (
              <a className="link" href={active.filePath} target="_blank" rel="noreferrer">
                Open file <ExternalLink size={16} />
              </a>
            )}
          </div>
        </article>
      </dialog>
    </>
  );
}

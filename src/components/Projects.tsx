import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { projects } from '../data/projects';
import { usePreferences } from '../context/Preferences';
import type { Project, ProjectCategory } from '../types';
import { ProjectCard } from './ProjectCard';
import { ProjectModal } from './ProjectModal';
import { ProjectShowcase } from './ProjectShowcase';
import { SectionHeading } from './SectionHeading';

type Filter = 'all' | ProjectCategory;
const FILTERS: Filter[] = ['all', 'systems', 'web', 'automation'];
/** How many projects at the top of the current list get the large showcase layout. */
const FEATURED = 3;

const stats = {
  total: projects.length,
  live: projects.filter((p) => p.url).length,
  clients: projects.filter((p) => p.badge).length,
};

export function Projects() {
  const { t } = usePreferences();
  const [active, setActive] = useState<Project | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  // Only animate the list with CSS after the visitor changes the filter (GSAP handles the first reveal).
  const [changed, setChanged] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);

  const list = useMemo(
    () => (filter === 'all' ? projects : projects.filter((p) => p.category === filter)),
    [filter],
  );
  const featured = list.slice(0, FEATURED);
  const rest = list.slice(FEATURED);

  const open = useCallback((project: Project, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setActive(project);
  }, []);

  const close = useCallback(() => {
    setActive(null);
    // Return focus to the element that opened the dialog.
    requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  // The section height changes with the filter: let the scroll animations re-measure.
  useEffect(() => {
    if (changed) window.dispatchEvent(new Event('layoutchange'));
  }, [filter, changed]);

  const choose = (f: Filter) => {
    if (f === filter) return;
    setFilter(f);
    setChanged(true);
  };

  return (
    <section
      id="projects"
      className="relative overflow-hidden border-b border-line py-20 sm:py-28"
      aria-labelledby="projects-title"
    >
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-40 [mask-image:linear-gradient(to_bottom,#000,transparent)]"
      />
      <div className="container relative">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionHeading
              id="projects-title"
              eyebrow={t.projects.eyebrow}
              title={t.projects.title}
              lead={t.projects.lead}
            />
          </div>
          <dl className="grid grid-cols-3 gap-4 lg:col-span-4" data-anim="fade">
            {(['total', 'live', 'clients'] as const).map((k) => (
              <div key={k} className="flex flex-col border-s border-line ps-4">
                <dt className="mt-2 text-xs font-bold uppercase tracking-[0.14em] text-muted">
                  {t.projects.stats[k]}
                </dt>
                <dd className="order-first font-display text-4xl leading-none text-ink sm:text-5xl">
                  <span data-count={stats[k]}>{stats[k]}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div
          role="group"
          aria-label={t.projects.filterLabel}
          className="mt-12 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]"
          data-anim="fade"
        >
          {FILTERS.map((f) => {
            const count =
              f === 'all' ? projects.length : projects.filter((p) => p.category === f).length;
            const on = f === filter;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={on}
                onClick={() => choose(f)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-bold transition-all duration-300 ${
                  on
                    ? 'border-accent bg-accent-strong text-accent-ink shadow-[0_10px_30px_-10px_rgb(var(--accent)/0.7)]'
                    : 'border-line bg-surface text-muted hover:border-ink/30 hover:text-ink'
                }`}
              >
                {t.projects.categories[f]}
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] leading-none ${
                    on ? 'bg-black/20' : 'bg-surface-2'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div key={filter}>
          <div className="mt-16 space-y-28 sm:mt-20 sm:space-y-36">
            {featured.map((p, i) => (
              <div
                key={p.id}
                className={changed ? 'proj-in' : undefined}
                style={changed ? ({ '--d': `${i * 90}ms` } as CSSProperties) : undefined}
              >
                <ProjectShowcase project={p} index={i} onOpen={open} />
              </div>
            ))}
          </div>

          {rest.length > 0 && (
            <ul className="mt-28 grid gap-x-6 gap-y-12 border-t border-line pt-16 sm:mt-36 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((p, i) => (
                <li
                  key={p.id}
                  className={changed ? 'proj-in' : undefined}
                  style={
                    changed ? ({ '--d': `${(i % 3) * 80 + 200}ms` } as CSSProperties) : undefined
                  }
                >
                  <ProjectCard project={p} index={i + FEATURED} onOpen={open} animate={!changed} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <ProjectModal project={active} onClose={close} />
    </section>
  );
}

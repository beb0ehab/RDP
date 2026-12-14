import { asset } from '../config';
import { usePreferences } from '../context/Preferences';
import { getScreenshot } from '../lib/screenshots';
import type { Project } from '../types';
import { ArrowIcon, ExternalIcon } from './Icons';
import { ProjectMedia } from './ProjectMedia';

interface Props {
  project: Project;
  /** Position in the current list, shown as a big outlined "01", "02"… */
  index: number;
  onOpen: (project: Project, trigger: HTMLElement) => void;
}

/** Large, alternating "featured" row: big screenshot with a phone on one side, the story on the other. */
export function ProjectShowcase({ project, index, onOpen }: Props) {
  const { t, lang } = usePreferences();
  const title = project.title[lang];
  const shot = getScreenshot(project.id);
  const flip = index % 2 === 1;
  const number = String(index + 1).padStart(2, '0');

  return (
    <article
      className="group relative grid items-center gap-8 lg:grid-cols-12 lg:gap-14"
      data-anim="feature"
    >
      {/* Media */}
      <div className={`relative lg:col-span-7 ${flip ? 'lg:order-2' : ''}`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 -z-10 rounded-[2rem] bg-[radial-gradient(60%_60%_at_50%_50%,rgb(var(--accent)/0.22),transparent_70%)] opacity-60 blur-2xl transition-opacity duration-700 group-hover:opacity-100"
        />
        <div
          data-feature-media
          data-tilt
          className="sheen relative overflow-hidden rounded-xl border border-line bg-surface shadow-lift transition-[border-color] duration-500 group-hover:border-accent/60"
        >
          <ProjectMedia
            project={project}
            lang={lang}
            alt={`${title} — ${t.projects.desktopShot}`}
            sizes="(min-width: 1280px) 720px, (min-width: 1024px) 58vw, 100vw"
            large
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
          />
        </div>
        {shot?.mobile && (
          <div
            data-feature-phone
            className={`absolute -bottom-6 w-[23%] max-w-[150px] overflow-hidden rounded-[14px] border-[4px] border-black bg-black shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] sm:-bottom-8 ${
              flip ? 'start-3 sm:-start-6' : 'end-3 sm:-end-6'
            }`}
          >
            <img
              src={asset(shot.mobileSmall ?? shot.mobile)}
              {...(shot.mobileSmall && {
                srcSet: `${asset(shot.mobileSmall)} 195w, ${asset(shot.mobile)} 390w`,
                sizes: '150px',
              })}
              width={shot.mobileWidth}
              height={shot.mobileHeight}
              alt={`${title} — ${t.projects.mobileShot}`}
              loading="lazy"
              decoding="async"
              className="block aspect-[390/844] h-auto w-full object-cover object-top"
            />
          </div>
        )}
      </div>

      {/* Story */}
      <div className={`relative lg:col-span-5 ${flip ? 'lg:order-1' : ''}`}>
        <div className="relative">
          <span
            aria-hidden="true"
            dir="ltr"
            data-feature-number
            className="text-outline mb-4 block select-none font-display text-7xl leading-none sm:text-8xl"
          >
            {number}
          </span>
          <p data-feature-text className="eyebrow">
            <span aria-hidden="true" className="h-px w-8 bg-accent" />
            {t.projects.featured} · {t.projects.categories[project.category]}
          </p>

          {project.badge && (
            <p data-feature-text className="mt-4">
              <span className="inline-flex rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
                {project.badge[lang]}
              </span>
            </p>
          )}

          <h3
            data-feature-text
            className="mt-4 font-display text-5xl leading-[0.95] sm:text-6xl lg:text-7xl"
          >
            {title}
          </h3>
          <p
            data-feature-text
            className="mt-3 text-sm font-bold uppercase tracking-[0.14em] text-accent"
          >
            {project.subtitle[lang]}
          </p>
          <p data-feature-text className="mt-5 text-pretty leading-relaxed text-muted sm:text-lg">
            {project.summary[lang]}
          </p>

          <ul
            data-feature-text
            className="mt-6 flex flex-wrap gap-2"
            aria-label={t.projects.techStack}
          >
            {project.tech.slice(0, 5).map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-muted"
              >
                {tech}
              </li>
            ))}
          </ul>

          <div data-feature-text className="mt-8 flex flex-wrap items-center gap-3">
            {project.landing ? (
              <a href={asset(project.landing)} className="btn-primary">
                {t.projects.productPage}
                <ArrowIcon size={18} className="rtl:-scale-x-100" />
              </a>
            ) : (
              <button
                type="button"
                className="btn-primary"
                aria-haspopup="dialog"
                onClick={(e) => onOpen(project, e.currentTarget)}
              >
                {t.projects.explore}
                <span className="sr-only">: {title}</span>
                <ArrowIcon size={18} className="rtl:-scale-x-100" />
              </button>
            )}
            {project.url && (
              <a href={project.url} target="_blank" rel="noopener" className="btn-secondary">
                {t.projects.liveSite}
                <ExternalIcon size={16} />
                <span className="sr-only">{t.a11y.opensInNewTab}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

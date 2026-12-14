import { asset } from '../config';
import { usePreferences } from '../context/Preferences';
import { getScreenshot } from '../lib/screenshots';
import type { Project } from '../types';
import { ArrowIcon, ExternalIcon } from './Icons';
import { ProjectMedia } from './ProjectMedia';

interface Props {
  project: Project;
  /** Position in the list, shown as a big "01", "02"… label. */
  index: number;
  onOpen: (project: Project, trigger: HTMLElement) => void;
  /** Use the scroll-reveal hooks (off for cards mounted after a filter change). */
  animate?: boolean;
}

const stretched =
  "after:absolute after:inset-0 after:rounded-md after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent";

export function ProjectCard({ project, index, onOpen, animate = true }: Props) {
  const { t, lang } = usePreferences();
  const title = project.title[lang];
  const shot = getScreenshot(project.id);

  return (
    <article
      className={`group relative flex h-full flex-col ${animate ? 'reveal' : ''}`}
      data-anim={animate ? 'card' : undefined}
    >
      <div
        data-tilt
        className="sheen relative overflow-hidden rounded-lg border border-line bg-surface transition-[border-color,box-shadow] duration-300 group-hover:border-accent/70 group-hover:shadow-[0_18px_40px_-18px_rgb(var(--accent)/0.55)]"
      >
        <ProjectMedia
          project={project}
          lang={lang}
          alt={`${title} — ${t.projects.desktopShot}`}
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/80 via-transparent via-40% to-transparent"
        />
        <span
          aria-hidden="true"
          dir="ltr"
          className="absolute start-4 top-3 font-display text-4xl leading-none text-[#ff4655] drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        {shot?.mobile && (
          <div className="absolute bottom-3 end-3 w-[20%] overflow-hidden rounded-[8px] border-[3px] border-black/90 bg-black shadow-lift">
            <img
              src={asset(shot.mobileSmall ?? shot.mobile)}
              {...(shot.mobileSmall && {
                srcSet: `${asset(shot.mobileSmall)} 195w, ${asset(shot.mobile)} 390w`,
                sizes: '80px',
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

      <div className="mt-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
            {t.projects.categories[project.category]}
          </p>
          <h3 className="font-display text-2xl leading-tight">
            {project.landing ? (
              <a href={asset(project.landing)} className={stretched}>
                {title}
                <span className="sr-only"> — {t.projects.productPage}</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={(e) => onOpen(project, e.currentTarget)}
                className={`text-start ${stretched}`}
                aria-haspopup="dialog"
              >
                <span className="sr-only">{t.projects.viewDetails} </span>
                {title}
              </button>
            )}
          </h3>
          <p className="mt-1 text-xs font-bold uppercase tracking-[0.14em] text-accent">
            {project.subtitle[lang]}
          </p>
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">
            {project.summary[lang]}
          </p>
          {project.landing && (
            <p
              aria-hidden="true"
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-ink"
            >
              {t.projects.productPage} <ArrowIcon size={14} className="rtl:-scale-x-100" />
            </p>
          )}
        </div>
        {project.url && (
          <a
            href={project.url}
            target="_blank"
            rel="noopener"
            className="relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-muted transition-colors hover:border-accent hover:text-accent"
            title={t.projects.liveSite}
          >
            <ExternalIcon size={16} />
            <span className="sr-only">
              {t.projects.liveSite} — {title} {t.a11y.opensInNewTab}
            </span>
          </a>
        )}
      </div>
    </article>
  );
}

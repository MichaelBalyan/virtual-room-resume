import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Rocket,
  X,
} from 'lucide-react';
import { PROFILE } from '../data/profile';
import type { StationId } from '../room/roomState';

interface StationModalProps {
  station: StationId | null;
  rocketLaunched: boolean;
  onToggleRocket: () => void;
  onClose: () => void;
}

export function StationModal({
  station,
  rocketLaunched,
  onToggleRocket,
  onClose,
}: StationModalProps) {
  const [copiedKey, setCopiedKey] = useState<'email' | 'phone' | null>(null);
  const [imgError, setImgError] = useState(false);

  if (!station) return null;

  const copyValue = async (key: 'email' | 'phone', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }
  };

  const titles: Record<StationId, { kicker: string; heading: string }> = {
    profile: { kicker: 'Primary Monitor', heading: PROFILE.displayName },
    cv: { kicker: 'Desktop CV Stand', heading: 'Curriculum Vitae' },
    projects: { kicker: 'Secondary Monitor & Posters', heading: 'Games & Java Projects' },
    shelf: { kicker: 'Bookshelf Archive', heading: 'Education, Stack & Languages' },
    portrait: { kicker: 'Wall Gallery Frame', heading: PROFILE.displayName },
    rocket: { kicker: 'Interactive Display', heading: 'Vibe Coding & Next Lab' },
    contact: { kicker: 'Smartphone Dock', heading: 'Get in Touch' },
  };

  const meta = titles[station];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[rgba(10,9,8,0.66)] p-4 md:p-6"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="station-modal-title"
        className="studio-scroll relative max-h-[84vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[rgba(244,239,232,0.16)] bg-[#191715] p-6 text-[#f4efe8] shadow-[0_24px_64px_rgba(0,0,0,0.6)] md:p-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[rgba(244,239,232,0.12)] pb-4">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#e5a055]">
              {meta.kicker}
            </p>
            <h2
              id="station-modal-title"
              className="mt-1 font-display text-2xl font-bold tracking-tight text-[#f4efe8] md:text-3xl"
            >
              {meta.heading}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[rgba(244,239,232,0.14)] text-[#d4cabf] transition-colors hover:bg-[rgba(244,239,232,0.08)] hover:text-[#f4efe8]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6">
          {station === 'profile' && (
            <div className="space-y-6">
              <div className="text-sm font-medium text-[#c8bfb4]">
                {PROFILE.role} · {PROFILE.specialty} · {PROFILE.location}
              </div>

              <p className="text-[15px] leading-relaxed text-[#e6dfd6]">
                {PROFILE.about}
              </p>

              <div className="border-t border-[rgba(244,239,232,0.1)] pt-5">
                <h3 className="text-sm font-semibold text-[#f4efe8]">
                  Current Focus
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#c2b8ac]">
                  {PROFILE.experienceNote}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#d9822b] px-5 text-sm font-semibold text-[#15120f] transition-colors hover:bg-[#e89440]"
                >
                  <span>GitHub Profile</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[rgba(244,239,232,0.2)] px-5 text-sm font-medium text-[#f4efe8] transition-colors hover:bg-[rgba(244,239,232,0.08)]"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}

          {station === 'cv' && (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-[#c8bfb4]">
                  {PROFILE.legalName} · Java Software Developer CV (PDF)
                </p>
                <div className="flex items-center gap-2">
                  <a
                    href={PROFILE.cvPdfPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[rgba(244,239,232,0.2)] px-4 text-sm font-medium text-[#f4efe8] transition-colors hover:bg-[rgba(244,239,232,0.08)]"
                  >
                    <span>Open PDF</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={PROFILE.cvPdfPath}
                    download={PROFILE.cvFilename}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#d9822b] px-4 text-sm font-semibold text-[#15120f] transition-colors hover:bg-[#e89440]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download</span>
                  </a>
                </div>
              </div>

              {/* Clean structured CV sheet matching attached PDF */}
              <div className="overflow-hidden rounded-lg border border-[rgba(244,239,232,0.14)] bg-[#f7f8fa] text-[#17202b]">
                <div className="grid grid-cols-1 md:grid-cols-[200px_1fr]">
                  <div className="space-y-5 bg-[#07214d] p-5 text-[#edf2f7]">
                    <div>
                      <h4 className="text-xs font-semibold tracking-wider text-[#9db6d8]">
                        About Me
                      </h4>
                      <p className="mt-2 text-xs leading-relaxed text-[#dce5f2]">
                        {PROFILE.about}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold tracking-wider text-[#9db6d8]">
                        Contacts
                      </h4>
                      <div className="mt-2 space-y-1 text-xs text-[#dce5f2]">
                        <div>{PROFILE.phone}</div>
                        <div className="break-all">{PROFILE.email}</div>
                        <div>{PROFILE.address}</div>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold tracking-wider text-[#9db6d8]">
                        Languages
                      </h4>
                      <div className="mt-2 space-y-1 text-xs text-[#dce5f2]">
                        {PROFILE.languages.map((lang) => (
                          <div key={lang.name}>
                            <span className="font-semibold text-white">{lang.name}:</span>{' '}
                            {lang.level}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-5 p-5">
                    <div className="border-b border-[#d5dce6] pb-3">
                      <div className="font-display text-2xl font-bold text-[#0f172a]">
                        {PROFILE.displayName}
                      </div>
                      <div className="text-sm font-medium text-[#475569]">
                        {PROFILE.role} · {PROFILE.specialty}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold tracking-wider text-[#07214d]">
                        Education
                      </h4>
                      <div className="mt-1.5 text-sm font-semibold text-[#111827]">
                        {PROFILE.education.institution}
                      </div>
                      <div className="text-xs text-[#4b5563]">
                        {PROFILE.education.degree} · {PROFILE.education.period} ({PROFILE.education.graduation})
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold tracking-wider text-[#07214d]">
                        Tech Stack
                      </h4>
                      <div className="mt-2 space-y-1.5 text-xs text-[#334155]">
                        {PROFILE.skills.map((group) => (
                          <div key={group.label}>
                            <span className="font-semibold text-[#0f172a]">{group.label}:</span>{' '}
                            {group.items.join(', ')}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold tracking-wider text-[#07214d]">
                        Key Projects
                      </h4>
                      <div className="mt-2 space-y-2 text-xs text-[#334155]">
                        {PROFILE.projects.map((p) => (
                          <div key={p.id}>
                            <a
                              href={p.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-[#07214d] underline decoration-[#07214d]/30 underline-offset-2 hover:decoration-[#07214d]"
                            >
                              {p.title}
                            </a>{' '}
                            <span className="text-[#64748b]">· {p.stack}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {station === 'projects' && (
            <div className="divide-y divide-[rgba(244,239,232,0.12)]">
              {PROFILE.projects.map((project) => (
                <article key={project.id} className="py-5 first:pt-1 last:pb-1">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="max-w-md">
                      <div className="text-xs font-medium text-[#b8aea2]">
                        {project.category} · {project.stack}
                      </div>
                      <h3 className="mt-1 font-display text-xl font-semibold text-[#f4efe8]">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#cfc6ba]">
                        {project.description}
                      </p>
                    </div>
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-4 text-sm font-medium whitespace-nowrap transition-colors ${
                        project.featured
                          ? 'bg-[#d9822b] font-semibold text-[#15120f] hover:bg-[#e89440]'
                          : 'border border-[rgba(244,239,232,0.2)] text-[#f4efe8] hover:bg-[rgba(244,239,232,0.08)]'
                      }`}
                    >
                      <span>{project.actionLabel}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}

          {station === 'shelf' && (
            <div className="space-y-7">
              <div>
                <h3 className="text-xs font-semibold tracking-wide text-[#e5a055]">
                  Education
                </h3>
                <div className="mt-2 text-lg font-semibold text-[#f4efe8]">
                  {PROFILE.education.institution}
                </div>
                <div className="mt-1 text-sm text-[#c8bfb4]">
                  {PROFILE.education.degree} · {PROFILE.education.period} ·{' '}
                  {PROFILE.education.graduation}
                </div>
                <p className="mt-2 text-sm text-[#b8aea2]">
                  No commercial employment history yet — building practical mastery through college studies, Java OOP architecture, and shipped AI-assisted web games.
                </p>
              </div>

              <div className="border-t border-[rgba(244,239,232,0.12)] pt-5">
                <h3 className="text-xs font-semibold tracking-wide text-[#e5a055]">
                  Tech Stack & Engineering Concepts
                </h3>
                <div className="mt-3 space-y-4">
                  {PROFILE.skills.map((group) => (
                    <div key={group.label}>
                      <div className="text-sm font-semibold text-[#f4efe8]">
                        {group.label}
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-[#cfc6ba]">
                        {group.items.join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[rgba(244,239,232,0.12)] pt-5">
                <h3 className="text-xs font-semibold tracking-wide text-[#e5a055]">
                  Languages
                </h3>
                <div className="mt-3 divide-y divide-[rgba(244,239,232,0.08)]">
                  {PROFILE.languages.map((lang) => (
                    <div
                      key={lang.name}
                      className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <span className="text-sm font-semibold text-[#f4efe8]">
                        {lang.name}
                      </span>
                      <span className="text-sm text-[#c2b8ac]">
                        {lang.level} — {lang.note}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {station === 'portrait' && (
            <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-[240px_1fr]">
              <div className="overflow-hidden rounded-lg border border-[rgba(217,130,43,0.45)] bg-[#26221f]">
                {!imgError ? (
                  <img
                    src={PROFILE.portraitPath}
                    alt={`${PROFILE.displayName} portrait`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[3/4] items-center justify-center p-6 text-center text-sm text-[#c2b8ac]">
                    {PROFILE.displayName}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="text-sm font-medium text-[#e5a055]">
                  {PROFILE.role} · {PROFILE.specialty}
                </div>
                <p className="text-[15px] leading-relaxed text-[#e6dfd6]">
                  {PROFILE.about}
                </p>
                <div className="text-sm text-[#b8aea2]">
                  {PROFILE.education.institution} · {PROFILE.location}
                </div>
              </div>
            </div>
          )}

          {station === 'rocket' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 border-b border-[rgba(244,239,232,0.12)] pb-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-md text-sm leading-relaxed text-[#cfc6ba]">
                  What is next on the launchpad — blending strong Java OOP fundamentals with AI-assisted Vibe Coding to ship real products and finish YSCI in 2027.
                </p>
                <button
                  type="button"
                  onClick={onToggleRocket}
                  className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-[#d9822b] px-5 text-sm font-semibold text-[#15120f] transition-colors hover:bg-[#e89440]"
                >
                  <Rocket className="h-4 w-4" aria-hidden="true" />
                  <span>{rocketLaunched ? 'Dock Rocket' : 'Launch Rocket'}</span>
                </button>
              </div>

              <div className="divide-y divide-[rgba(244,239,232,0.1)]">
                {PROFILE.roadmap.map((item, idx) => (
                  <div key={item.id} className="py-4 first:pt-1 last:pb-1">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-lg font-semibold text-[#f4efe8]">
                        0{idx + 1}. {item.title}
                      </h3>
                      <span className="shrink-0 font-mono text-xs tabular-nums text-[#e5a055]">
                        {item.timeframe}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#c2b8ac]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {station === 'contact' && (
            <div className="space-y-5">
              <p className="text-sm leading-relaxed text-[#cfc6ba]">
                Reach out directly for collaborations, internships, junior developer opportunities, or to talk about Java and AI-built games.
              </p>

              <div className="divide-y divide-[rgba(244,239,232,0.12)] border-y border-[rgba(244,239,232,0.12)]">
                <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 shrink-0 text-[#e5a055]" aria-hidden="true" />
                    <div>
                      <div className="text-xs text-[#b8aea2]">Email</div>
                      <a
                        href={PROFILE.emailHref}
                        className="text-sm font-medium text-[#f4efe8] hover:text-[#e5a055]"
                      >
                        {PROFILE.email}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyValue('email', PROFILE.email)}
                    className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[rgba(244,239,232,0.16)] px-3 text-xs font-medium text-[#f4efe8] transition-colors hover:bg-[rgba(244,239,232,0.08)]"
                  >
                    {copiedKey === 'email' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#7ec49a]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 shrink-0 text-[#e5a055]" aria-hidden="true" />
                    <div>
                      <div className="text-xs text-[#b8aea2]">Phone</div>
                      <a
                        href={PROFILE.phoneHref}
                        className="font-mono text-sm font-medium tabular-nums text-[#f4efe8] hover:text-[#e5a055]"
                      >
                        {PROFILE.phone}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyValue('phone', PROFILE.phone)}
                    className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[rgba(244,239,232,0.16)] px-3 text-xs font-medium text-[#f4efe8] transition-colors hover:bg-[rgba(244,239,232,0.08)]"
                  >
                    {copiedKey === 'phone' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#7ec49a]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-3 py-4">
                  <MapPin className="h-4 w-4 shrink-0 text-[#e5a055]" aria-hidden="true" />
                  <div>
                    <div className="text-xs text-[#b8aea2]">Location</div>
                    <div className="text-sm font-medium text-[#f4efe8]">
                      {PROFILE.address}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#d9822b] px-5 text-sm font-semibold text-[#15120f] transition-colors hover:bg-[#e89440]"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[rgba(244,239,232,0.2)] px-5 text-sm font-medium text-[#f4efe8] transition-colors hover:bg-[rgba(244,239,232,0.08)]"
                >
                  <span>GitHub</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

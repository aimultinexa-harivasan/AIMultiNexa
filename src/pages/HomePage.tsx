import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { BRAND, CORE_MODULES, LEARNING_PATHS } from '@shared/curriculum';
import type { DifficultyLevel } from '@shared/schema';
import { MotionHero } from '@/src/components/hero/MotionHero';
import { GitHubReposSection } from '@/src/components/GitHubReposSection';
import { FeaturedDocsSection } from '@/src/components/FeaturedDocsSection';
import { YouTubeShortsSection } from '@/src/components/YouTubeShortsSection';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';

const LEVELS: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export function HomePage() {
  useDocumentMeta({
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.mission,
  });

  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel>('Beginner');

  return (
    <main>
      <MotionHero />

      {/* Official AIMultiNexa Banner */}
      <section
        aria-label="AIMultiNexa banner"
        className="border-t border-[#DDE1F0] bg-[#F7F8FC] py-10 sm:py-14 dark:border-[#202A52] dark:bg-[#0B1437]/40"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
          <div className="overflow-hidden rounded-2xl border border-[#DDE1F0] bg-white shadow-sm dark:border-[#202A52]">
            <img
              src="/assets/aistudio/WhatsApp_Image_2026-07-21_at_17.09.44_1cc298ed.jpeg"
              alt="AIMultiNexa — AI • Tech • Future: Simple visuals, short videos, and daily knowledge across Artificial Intelligence, AI Agents & MCP, Programming & Coding, Data Science & ML, Cloud Computing, Cyber Security, Tools & Automation, and Future Tech & Innovation."
              className="block h-auto w-full object-contain"
              loading="eager"
            />
          </div>
        </div>
      </section>

      {/* Section 1: 10 Core Modules with structured roadmaps */}
      <section
        id="curriculum"
        aria-labelledby="curriculum-heading"
        className="border-t border-[#DDE1F0] bg-white py-20 sm:py-24 dark:border-[#202A52] dark:bg-[#070C24]"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.12em] text-[#2563EB] dark:text-[#AA88FF]">
                Curriculum Blueprint
              </p>
              <h2
                id="curriculum-heading"
                className="hero-headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1437] sm:text-4xl dark:text-white"
              >
                Ten core tracks, structured from first principles to production
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
                Every module is organized into Beginner, Intermediate, and Advanced roadmaps with clear prerequisites, measurable outcomes, ordered lessons, and a capstone project. Lesson drafts are actively being authored for Phase 2.
              </p>
            </div>

            <div
              role="group"
              aria-label="Preview roadmap level"
              className="inline-flex self-start rounded-lg border border-[#DDE1F0] bg-[#F7F8FC] p-1 dark:border-[#202A52] dark:bg-[#0B1437]"
            >
              {LEVELS.map((level) => {
                const active = selectedLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSelectedLevel(level)}
                    className={`min-h-[36px] rounded-md px-3.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'brand-gradient text-white'
                        : 'text-[#525B7A] hover:text-[#0B1437] dark:text-[#A3ABCC] dark:hover:text-white'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {CORE_MODULES.map((mod) => {
              const matchingPath = LEARNING_PATHS.find(
                (p) => p.moduleSlug === mod.slug && p.level === selectedLevel,
              );
              const isWide = mod.number === 2;
              return (
                <article
                  key={mod.id}
                  className={`flex flex-col justify-between rounded-xl border border-[#DDE1F0] bg-white p-6 transition-colors hover:border-[#2563EB]/50 dark:border-[#202A52] dark:bg-[#0B1437] dark:hover:border-[#AA88FF]/50 ${
                    isWide ? 'lg:col-span-2' : ''
                  }`}
                >
                  <div>
                    <p className="text-xs text-[#525B7A] tabular-nums dark:text-[#A3ABCC]">
                      <span>{String(mod.number).padStart(2, '0')}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{selectedLevel}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{mod.status}</span>
                    </p>
                    <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-[#0B1437] dark:text-white">
                      {mod.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
                      {matchingPath ? matchingPath.summary : mod.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#DDE1F0]/80 pt-4 dark:border-[#202A52]">
                    <span className="text-xs text-[#525B7A] dark:text-[#A3ABCC]">
                      {mod.focusAreas.slice(0, 3).join(' · ')}
                    </span>
                    {matchingPath && (
                      <Link
                        to={`/paths/${matchingPath.slug}`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-[#2563EB] whitespace-nowrap shrink-0 hover:underline dark:text-[#AA88FF]"
                      >
                        Open
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-10 flex justify-start">
            <Link
              to="/paths"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#DDE1F0] bg-white px-5 text-sm font-medium text-[#0B1437] transition-colors hover:border-[#2563EB]/60 dark:border-[#202A52] dark:bg-[#0B1437] dark:text-white dark:hover:border-[#AA88FF]/60"
            >
              Browse all 30 structured roadmaps
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 2: Live GitHub Repositories of harivasan1 */}
      <section
        id="github-work"
        aria-label="Open-source repositories"
        className="border-t border-[#DDE1F0] bg-[#F7F8FC] py-20 sm:py-24 dark:border-[#202A52] dark:bg-[#0B1437]/40"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
          <GitHubReposSection limit={6} heading="Open-source code from GitHub" />
          <div className="mt-8">
            <Link
              to="/projects"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#2563EB] hover:underline dark:text-[#AA88FF]"
            >
              View all repository names
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 3: Technical Documentation & Visual Blueprints */}
      <section
        id="documentation"
        aria-label="Technical documentation and architecture blueprints"
        className="border-t border-[#DDE1F0] bg-white py-20 sm:py-24 dark:border-[#202A52] dark:bg-[#070C24]"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
          <FeaturedDocsSection />
          <div className="mt-8">
            <Link
              to="/library"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#2563EB] hover:underline dark:text-[#AA88FF]"
            >
              Open full library
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 4: YouTube Shorts */}
      <section
        id="shorts"
        aria-label="YouTube Shorts"
        className="border-t border-[#DDE1F0] bg-[#F7F8FC] py-20 sm:py-24 dark:border-[#202A52] dark:bg-[#0B1437]/40"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
          <YouTubeShortsSection />
        </div>
      </section>

      {/* Section 5: Platform approach & founder */}
      <section
        aria-labelledby="founder-heading"
        className="border-t border-[#DDE1F0] bg-white py-20 sm:py-24 dark:border-[#202A52] dark:bg-[#070C24]"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
          <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
            <div>
              <p className="text-xs font-medium tracking-[0.12em] text-[#2563EB] dark:text-[#AA88FF]">
                Built in public
              </p>
              <h2
                id="founder-heading"
                className="hero-headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1437] sm:text-4xl dark:text-white"
              >
                Practical engineering education without inflated claims
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
                AIMultiNexa combines project-based curricula, structured engineering roadmaps, and readable technical documentation. Content is published transparently as each phase is built, tested, and verified—no fabricated certifications, placeholder reviews, or vanity counters.
              </p>

              <div className="mt-8 grid gap-6 border-t border-[#DDE1F0] pt-8 sm:grid-cols-3 dark:border-[#202A52]">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0B1437] dark:text-white">
                    01. Understand
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
                    Structured prerequisites and focused objectives before diving into code.
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0B1437] dark:text-white">
                    02. Build
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
                    Hands-on capstone deliverables tied directly to every level of every track.
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0B1437] dark:text-white">
                    03. Ship
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
                    Clean GitHub repositories, tests, documentation, and honest post-launch notes.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#DDE1F0] bg-[#F7F8FC] p-7 dark:border-[#202A52] dark:bg-[#0B1437]">
              <p className="text-xs font-medium text-[#525B7A] dark:text-[#A3ABCC]">
                Founder & Builder
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#0B1437] dark:text-white">
                {BRAND.founder}
              </h3>
              <p className="mt-1.5 text-sm text-[#525B7A] dark:text-[#A3ABCC]">
                {BRAND.founderRole}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
                Creating AIMultiNexa to give students and developers worldwide an open, well-structured path across AI engineering, full-stack systems, cloud infrastructure, and defensive security.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={BRAND.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="brand-gradient inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:opacity-95"
                >
                  GitHub Profile
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <Link
                  to="/about"
                  className="inline-flex min-h-[42px] items-center rounded-lg border border-[#DDE1F0] bg-white px-4 text-sm font-medium text-[#0B1437] whitespace-nowrap shrink-0 hover:border-[#2563EB]/60 dark:border-[#202A52] dark:bg-[#070C24] dark:text-white dark:hover:border-[#AA88FF]/60"
                >
                  Read the roadmap
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

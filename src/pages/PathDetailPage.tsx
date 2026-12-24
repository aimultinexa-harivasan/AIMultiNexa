import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { BRAND, getPathBySlug, getPathsByModuleSlug } from '@shared/curriculum';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';

export function PathDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const path = slug ? getPathBySlug(slug) : undefined;

  useDocumentMeta({
    title: path ? `${path.title} (${path.level}) — ${BRAND.name}` : `Roadmap not found — ${BRAND.name}`,
    description: path?.summary ?? 'The requested learning roadmap could not be found.',
  });

  if (!path) {
    return (
      <main className="mx-auto max-w-[1440px] px-6 pt-32 pb-24 sm:px-10">
        <h1 className="font-display text-3xl font-bold text-[#0B1437] dark:text-white">
          Roadmap not found
        </h1>
        <p className="mt-3 text-base text-[#525B7A] dark:text-[#A3ABCC]">
          No learning path matches the requested URL.
        </p>
        <Link
          to="/paths"
          className="brand-gradient mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to all paths
        </Link>
      </main>
    );
  }

  const siblingPaths = getPathsByModuleSlug(path.moduleSlug);

  return (
    <main className="mx-auto max-w-[1440px] px-6 pt-28 pb-20 sm:px-10">
      <Link
        to="/paths"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#525B7A] hover:text-[#0B1437] dark:text-[#A3ABCC] dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All roadmaps
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.45fr_0.55fr]">
        <div>
          <p className="text-xs text-[#525B7A] tabular-nums dark:text-[#A3ABCC]">
            <span>{String(path.moduleNumber).padStart(2, '0')}. {path.moduleTitle}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{path.level}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{path.status}</span>
          </p>
          <h1 className="hero-headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1437] sm:text-5xl dark:text-white">
            {path.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
            {path.summary}
          </p>

          {/* Sibling level switcher */}
          <div className="mt-6 flex flex-wrap gap-2" role="navigation" aria-label="Track levels">
            {siblingPaths.map((sibling) => {
              const active = sibling.slug === path.slug;
              return (
                <Link
                  key={sibling.id}
                  to={`/paths/${sibling.slug}`}
                  className={`inline-flex min-h-[38px] items-center rounded-lg border px-4 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'brand-gradient border-transparent text-white'
                      : 'border-[#DDE1F0] bg-white text-[#525B7A] hover:text-[#0B1437] dark:border-[#202A52] dark:bg-[#0B1437] dark:text-[#A3ABCC] dark:hover:text-white'
                  }`}
                >
                  {sibling.level}
                </Link>
              );
            })}
          </div>

          {/* Ordered Lesson Syllabus */}
          <section aria-labelledby="syllabus-heading" className="mt-12">
            <h2
              id="syllabus-heading"
              className="font-display text-2xl font-bold tracking-tight text-[#0B1437] dark:text-white"
            >
              Ordered lessons
            </h2>
            <p className="mt-1.5 text-sm text-[#525B7A] dark:text-[#A3ABCC]">
              Full lesson guides, runnable code examples, exercises, and completion tracking arrive in Phase 2 and Phase 3.
            </p>
            <ol className="mt-6 divide-y divide-[#DDE1F0] rounded-xl border border-[#DDE1F0] bg-white dark:divide-[#202A52] dark:border-[#202A52] dark:bg-[#0B1437]">
              {path.lessons.map((lesson) => (
                <li key={lesson.id} className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs text-[#525B7A] tabular-nums dark:text-[#A3ABCC]">
                      Lesson {String(lesson.order).padStart(2, '0')} · {lesson.status}
                    </p>
                    <h3 className="mt-1 font-display text-base font-semibold text-[#0B1437] dark:text-white">
                      {lesson.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#525B7A] dark:text-[#A3ABCC]">
                      {lesson.summary}
                    </p>
                  </div>
                  <Link
                    to={`/lessons/${lesson.slug}`}
                    className="inline-flex items-center gap-1 self-start text-xs font-medium text-[#2563EB] whitespace-nowrap shrink-0 hover:underline sm:self-center dark:text-[#AA88FF]"
                  >
                    Preview slot
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ol>
          </section>

          {/* Capstone Project */}
          <section
            aria-labelledby="capstone-heading"
            className="mt-12 rounded-xl border border-[#DDE1F0] bg-[#F7F8FC] p-6 sm:p-8 dark:border-[#202A52] dark:bg-[#0B1437]"
          >
            <p className="text-xs text-[#525B7A] dark:text-[#A3ABCC]">
              Capstone project · {path.project.status}
            </p>
            <h2
              id="capstone-heading"
              className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#0B1437] dark:text-white"
            >
              {path.project.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
              {path.project.summary}
            </p>
            <ul className="mt-5 space-y-2 text-sm text-[#0B1437] dark:text-[#F4F6FC]">
              {path.project.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB] dark:text-[#AA88FF]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Sidebar: Prerequisites and Learning Outcomes */}
        <aside className="space-y-6">
          <div className="rounded-xl border border-[#DDE1F0] bg-white p-6 dark:border-[#202A52] dark:bg-[#0B1437]">
            <h2 className="font-display text-lg font-semibold text-[#0B1437] dark:text-white">
              Prerequisites
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[#525B7A] dark:text-[#A3ABCC]">
              {path.prerequisites.map((req) => (
                <li key={req} className="flex items-start gap-2">
                  <span aria-hidden="true" className="text-[#2563EB] dark:text-[#AA88FF]">·</span>
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#DDE1F0] bg-white p-6 dark:border-[#202A52] dark:bg-[#0B1437]">
            <h2 className="font-display text-lg font-semibold text-[#0B1437] dark:text-white">
              What you will build & learn
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-[#525B7A] dark:text-[#A3ABCC]">
              {path.outcomes.map((outcome) => (
                <li key={outcome} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB] dark:text-[#AA88FF]" aria-hidden="true" />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}

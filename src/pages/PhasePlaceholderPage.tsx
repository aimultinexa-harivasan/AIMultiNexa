import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BRAND } from '@shared/curriculum';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';

interface PhasePlaceholderPageProps {
  title: string;
  phase: number;
  description: string;
}

export function PhasePlaceholderPage({
  title,
  phase,
  description,
}: PhasePlaceholderPageProps) {
  useDocumentMeta({
    title: `${title} — ${BRAND.name}`,
    description,
  });

  return (
    <main className="mx-auto max-w-[1440px] px-6 pt-32 pb-24 sm:px-10">
      <div className="max-w-2xl rounded-xl border border-[#DDE1F0] bg-[#F7F8FC] p-8 sm:p-10 dark:border-[#202A52] dark:bg-[#0B1437]">
        <p className="text-xs text-[#525B7A] tabular-nums dark:text-[#A3ABCC]">
          In progress · Scheduled for Phase {phase}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1437] dark:text-white">
          {title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
          {description}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            to="/paths"
            className="brand-gradient inline-flex min-h-[42px] items-center rounded-lg px-5 text-sm font-semibold text-white"
          >
            Explore roadmaps
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#DDE1F0] bg-white px-4 text-sm font-medium text-[#0B1437] dark:border-[#202A52] dark:bg-[#070C24] dark:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return home
          </Link>
        </div>
      </div>
    </main>
  );
}

import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BRAND } from '@shared/curriculum';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';

export function NotFoundPage() {
  useDocumentMeta({
    title: `Page not found — ${BRAND.name}`,
    description: 'The requested page does not exist.',
  });

  return (
    <main className="mx-auto max-w-[1440px] px-6 pt-32 pb-24 sm:px-10">
      <div className="max-w-xl">
        <p className="text-xs font-medium text-[#525B7A] tabular-nums dark:text-[#A3ABCC]">
          404
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#0B1437] dark:text-white">
          Page not found
        </h1>
        <p className="mt-3 text-base text-[#525B7A] dark:text-[#A3ABCC]">
          The page you tried to visit does not exist or has moved.
        </p>
        <Link
          to="/"
          className="brand-gradient mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to home
        </Link>
      </div>
    </main>
  );
}

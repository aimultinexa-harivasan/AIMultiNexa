import { BRAND } from '@shared/curriculum';
import { FeaturedDocsSection } from '@/src/components/FeaturedDocsSection';
import { GitHubReposSection } from '@/src/components/GitHubReposSection';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';

export function ProjectsPage() {
  useDocumentMeta({
    title: `Projects & GitHub — ${BRAND.name}`,
    description: `Project repository names on GitHub (${BRAND.githubUsername}), technical documentation PDFs, and the Personal Cloud Server blueprint by ${BRAND.founder}.`,
  });

  return (
    <main className="mx-auto max-w-[1440px] space-y-20 px-6 pt-28 pb-20 sm:px-10">
      <section>
        <div className="mb-10 max-w-3xl">
          <p className="text-xs font-medium tracking-[0.12em] text-[#2563EB] dark:text-[#AA88FF]">
            Real-World Work
          </p>
          <h1 className="hero-headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1437] sm:text-5xl dark:text-white">
            Projects & repositories
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
            Direct links to public project repositories hosted on GitHub under {BRAND.githubUsername}, along with authored technical documentation and architecture blueprints.
          </p>
        </div>

        <GitHubReposSection showControls heading="GitHub repositories" />
      </section>

      <section className="border-t border-[#DDE1F0] pt-16 dark:border-[#202A52]">
        <FeaturedDocsSection heading="Project documentation & visual blueprints" />
      </section>
    </main>
  );
}

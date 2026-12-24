import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { BRAND } from '@shared/curriculum';
import { BrandMark } from './BrandMark';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#DDE1F0] bg-white dark:border-[#202A52] dark:bg-[#070C24]">
      <div className="mx-auto max-w-[1440px] px-6 py-14 sm:px-10">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <BrandMark size={34} />
              <span className="font-display text-lg font-bold tracking-tight text-[#0B1437] dark:text-white">
                {BRAND.name}
              </span>
            </Link>
            <p className="mt-2 text-xs font-medium tracking-[0.14em] text-[#525B7A] dark:text-[#A3ABCC]">
              {BRAND.tagline}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
              {BRAND.mission}
            </p>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-[#0B1437] dark:text-white">
              Learning
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-[#525B7A] dark:text-[#A3ABCC]">
              <li><Link to="/paths" className="hover:text-[#2563EB] dark:hover:text-[#AA88FF]">All Roadmaps</Link></li>
              <li><Link to="/library" className="hover:text-[#2563EB] dark:hover:text-[#AA88FF]">Lesson Library</Link></li>
              <li><Link to="/projects" className="hover:text-[#2563EB] dark:hover:text-[#AA88FF]">Projects & GitHub</Link></li>
              <li><Link to="/resources" className="hover:text-[#2563EB] dark:hover:text-[#AA88FF]">Resources</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-[#0B1437] dark:text-white">
              Platform
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-[#525B7A] dark:text-[#A3ABCC]">
              <li><Link to="/about" className="hover:text-[#2563EB] dark:hover:text-[#AA88FF]">About</Link></li>
              <li><Link to="/blog" className="hover:text-[#2563EB] dark:hover:text-[#AA88FF]">Technical Blog</Link></li>
              <li><Link to="/assistant" className="hover:text-[#2563EB] dark:hover:text-[#AA88FF]">AI Assistant</Link></li>
              <li><Link to="/dashboard" className="hover:text-[#2563EB] dark:hover:text-[#AA88FF]">Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-[#0B1437] dark:text-white">
              Open Source
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-[#525B7A] dark:text-[#A3ABCC]">
              <li>
                <a
                  href={BRAND.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#2563EB] dark:hover:text-[#AA88FF]"
                >
                  github.com/{BRAND.githubUsername}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>Built by {BRAND.founder}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#DDE1F0] pt-6 text-xs text-[#525B7A] sm:flex-row sm:items-center sm:justify-between dark:border-[#202A52] dark:text-[#A3ABCC]">
          <p>© {year} {BRAND.name}. Built and maintained by {BRAND.founder}.</p>
          <p>Phase 1 of 6 · Foundation, WebGL hero, roadmaps, and live GitHub sync</p>
        </div>
      </div>
    </footer>
  );
}

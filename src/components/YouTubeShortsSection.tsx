import { ExternalLink } from 'lucide-react';
import {
  YOUTUBE_CHANNEL_HANDLE,
  YOUTUBE_CHANNEL_URL,
  YOUTUBE_SHORTS,
} from '@shared/media';

interface YouTubeShortsSectionProps {
  heading?: string;
  description?: string;
}

export function YouTubeShortsSection({
  heading = 'Google Cloud Series — Shorts',
  description = 'Quick walkthroughs published on the AIMultiNexa YouTube channel covering Google Cloud Logging, Cloud DNS, and Cloud Functions.',
}: YouTubeShortsSectionProps) {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.12em] text-[#2563EB] dark:text-[#AA88FF]">
            YouTube Shorts
          </p>
          <h2 className="hero-headline-balance mt-2 font-display text-2xl font-bold tracking-tight text-[#0B1437] sm:text-3xl dark:text-white">
            {heading}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
            {description}
          </p>
        </div>

        <a
          href={YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-lg border border-[#DDE1F0] bg-white px-4 text-sm font-medium text-[#0B1437] whitespace-nowrap shrink-0 transition-colors hover:border-[#2563EB]/60 dark:border-[#202A52] dark:bg-[#0B1437] dark:text-white dark:hover:border-[#AA88FF]/60"
        >
          {YOUTUBE_CHANNEL_HANDLE}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {YOUTUBE_SHORTS.map((video) => (
          <article
            key={video.id}
            className="flex flex-col overflow-hidden rounded-xl border border-[#DDE1F0] bg-white dark:border-[#202A52] dark:bg-[#0B1437]"
          >
            <div className="relative aspect-[9/16] w-full bg-[#070C24]">
              <iframe
                src={video.embedUrl}
                title={video.title}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="h-full w-full border-0"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <p className="text-xs text-[#525B7A] dark:text-[#A3ABCC]">
                  <span>{video.series}</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>{video.part}</span>
                </p>
                <h3 className="mt-1.5 font-display text-base font-semibold tracking-tight text-[#0B1437] dark:text-white">
                  {video.title}
                </h3>
              </div>

              <div className="mt-4 border-t border-[#DDE1F0]/80 pt-3.5 dark:border-[#202A52]">
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:underline dark:text-[#AA88FF]"
                >
                  Watch on YouTube
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

import { useEffect } from 'react';

interface DocumentMetaOptions {
  title: string;
  description: string;
  robots?: string;
}

export function useDocumentMeta({ title, description, robots }: DocumentMetaOptions): void {
  useEffect(() => {
    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);

    if (!robots) return;

    let metaRobots = document.querySelector('meta[name="robots"]');
    const created = !metaRobots;
    const previous = metaRobots?.getAttribute('content') ?? null;
    if (!metaRobots) {
      metaRobots = document.createElement('meta');
      metaRobots.setAttribute('name', 'robots');
      document.head.appendChild(metaRobots);
    }
    metaRobots.setAttribute('content', robots);

    return () => {
      if (created) {
        metaRobots?.remove();
      } else if (previous !== null) {
        metaRobots?.setAttribute('content', previous);
      } else {
        metaRobots?.removeAttribute('content');
      }
    };
  }, [title, description, robots]);
}

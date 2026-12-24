import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BRAND, CORE_MODULES, getPathsByModuleSlug } from '@shared/curriculum';
import type {
  ConstellationController,
  ProjectedModuleLabel,
} from './ConstellationScene';
import { ConstellationSvgFallback } from './ConstellationSvgFallback';

export function MotionHero() {
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ConstellationController | null>(null);
  const labelElsRef = useRef<Map<string, HTMLAnchorElement>>(new Map());

  const [webglFallback, setWebglFallback] = useState(false);
  const [activeModuleSlug, setActiveModuleSlug] = useState<string | null>(null);
  const [scrollFade, setScrollFade] = useState(0);

  const handleLabelsUpdate = useCallback((labels: ProjectedModuleLabel[]) => {
    for (const label of labels) {
      const el = labelElsRef.current.get(label.slug);
      if (!el) continue;
      if (!label.visible) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }
      el.style.transform = `translate3d(${label.x.toFixed(1)}px, ${label.y.toFixed(1)}px, 0) translate(-50%, 14px)`;
      el.style.opacity = String(Math.max(0.32, 0.45 + label.depth * 0.55));
      el.style.zIndex = String(Math.round(label.depth * 20) + 1);
      el.style.pointerEvents = 'auto';
    }
  }, []);

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    let cancelled = false;
    const reducedMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );

    import('./ConstellationScene')
      .then(({ mountConstellationHero }) =>
        mountConstellationHero(mountEl, CORE_MODULES, {
          reducedMotion,
          onLabelsUpdate: handleLabelsUpdate,
          onHoverModule: (slug) => setActiveModuleSlug(slug),
          onSelectModule: (slug) => navigate(`/paths?module=${encodeURIComponent(slug)}`),
        }),
      )
      .then((controller) => {
        if (cancelled) {
          controller?.dispose();
          return;
        }
        if (!controller) {
          setWebglFallback(true);
          return;
        }
        controllerRef.current = controller;
      })
      .catch(() => {
        if (!cancelled) {
          setWebglFallback(true);
        }
      });

    return () => {
      cancelled = true;
      controllerRef.current?.dispose();
      controllerRef.current = null;
    };
  }, [handleLabelsUpdate, navigate]);

  useEffect(() => {
    controllerRef.current?.setActiveModule(activeModuleSlug);
  }, [activeModuleSlug]);

  // Smoothly fade the constellation back as the user scrolls down to the roadmap section
  useEffect(() => {
    const onScroll = () => {
      const section = sectionRef.current;
      if (!section) return;
      const height = Math.max(section.offsetHeight, 1);
      const progress = Math.min(1, Math.max(0, window.scrollY / (height * 0.85)));
      setScrollFade(progress);
      controllerRef.current?.setScrollFade(progress);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const activeModule = useMemo(
    () => CORE_MODULES.find((m) => m.slug === activeModuleSlug) ?? null,
    [activeModuleSlug],
  );
  const activePaths = useMemo(
    () => (activeModuleSlug ? getPathsByModuleSlug(activeModuleSlug) : []),
    [activeModuleSlug],
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Learning Constellation hero"
      className="relative min-h-[100svh] w-full overflow-x-clip bg-[#070C24] text-[#F4F6FC]"
    >
      {/* Subtle deep-navy radial depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 65% at 72% 48%, rgba(124, 58, 237, 0.16) 0%, rgba(37, 99, 235, 0.08) 42%, rgba(7, 12, 36, 0) 76%)',
        }}
      />

      <div
        className="relative z-10 mx-auto grid min-h-[100svh] max-w-[1440px] grid-cols-1 items-center gap-6 px-6 pt-24 pb-12 sm:px-10 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-8 lg:pt-20 lg:pb-10"
        style={{
          opacity: 1 - scrollFade * 0.5,
          transform: `translate3d(0, ${(scrollFade * 24).toFixed(1)}px, 0)`,
        }}
      >
        {/* Right on desktop, above text on mobile: 3D Learning Constellation */}
        <div className="order-1 relative h-[360px] w-full sm:h-[440px] lg:order-2 lg:h-[calc(100svh-7rem)] lg:min-h-[540px]">
          {webglFallback ? (
            <ConstellationSvgFallback
              modules={CORE_MODULES}
              activeModuleSlug={activeModuleSlug}
              onSelectModule={setActiveModuleSlug}
            />
          ) : (
            <div className="relative h-full w-full">
              <div ref={canvasMountRef} className="h-full w-full" />

              {/* Readable projected HTML labels as keyboard-accessible links */}
              {CORE_MODULES.map((mod) => {
                const isActive = activeModuleSlug === mod.slug;
                return (
                  <Link
                    key={mod.id}
                    ref={(el) => {
                      if (el) labelElsRef.current.set(mod.slug, el);
                      else labelElsRef.current.delete(mod.slug);
                    }}
                    to={`/paths?module=${encodeURIComponent(mod.slug)}`}
                    onMouseEnter={() => setActiveModuleSlug(mod.slug)}
                    onMouseLeave={() => setActiveModuleSlug(null)}
                    onFocus={() => setActiveModuleSlug(mod.slug)}
                    onBlur={() => setActiveModuleSlug(null)}
                    style={{ opacity: 0 }}
                    className={`absolute top-0 left-0 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 ${
                      isActive
                        ? 'border-[#AA88FF] bg-[#0B1437] text-white'
                        : 'border-[#202A52] bg-[#070C24]/90 text-[#A3ABCC] hover:border-[#AA88FF]/70 hover:text-white'
                    }`}
                  >
                    {String(mod.number).padStart(2, '0')} · {mod.shortTitle}
                  </Link>
                );
              })}
            </div>
          )}

          {/* Selected / Hovered module 3-level detail card */}
          {activeModule && activePaths.length > 0 && (
            <div
              onMouseEnter={() => setActiveModuleSlug(activeModule.slug)}
              onMouseLeave={() => setActiveModuleSlug(null)}
              className="absolute right-2 bottom-2 left-2 z-30 rounded-xl border border-[#202A52] bg-[#0B1437]/95 p-4 sm:right-auto sm:max-w-sm"
            >
              <p className="text-xs text-[#A3ABCC] tabular-nums">
                Module {String(activeModule.number).padStart(2, '0')} · Three structured levels
              </p>
              <h2 className="mt-1 font-display text-base font-semibold text-white">
                {activeModule.title}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {activePaths.map((p) => (
                  <Link
                    key={p.id}
                    to={`/paths/${p.slug}`}
                    className="inline-flex min-h-[34px] items-center rounded-lg border border-[#202A52] bg-[#070C24] px-3 text-xs font-medium text-[#F4F6FC] whitespace-nowrap transition-colors hover:border-[#AA88FF] hover:text-[#AA88FF]"
                  >
                    {p.level}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Left on desktop, below network on mobile: Headline, CTA, keyboard module index */}
        <div className="order-2 flex flex-col items-start lg:order-1">
          <p className="text-xs font-medium tracking-[0.14em] text-[#AA88FF]">
            {BRAND.tagline}
          </p>
          <h1 className="hero-headline-balance mt-3 font-display text-[clamp(2.5rem,4.9vw,4.35rem)] leading-[1.06] font-extrabold tracking-tight text-white">
            Learn it.
            <br />
            Build it.
            <br />
            <span className="brand-gradient-text">Ship it.</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-[#A3ABCC]">
            Explore how ten core AI and software engineering disciplines connect—from first principles to deployed projects. Hover or focus any node to inspect its three levels.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/paths"
              className="brand-gradient inline-flex min-h-[44px] items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-95"
            >
              Choose a path
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#curriculum"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-[#202A52] bg-[#0B1437] px-5 py-2.5 text-sm font-medium text-[#F4F6FC] whitespace-nowrap shrink-0 transition-colors hover:border-[#AA88FF]/60"
            >
              View roadmaps
            </a>
          </div>

          {/* Subtle keyboard-accessible module quick links */}
          <nav aria-label="Learning modules quick links" className="mt-8 w-full max-w-lg border-t border-[#202A52] pt-4">
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
              {CORE_MODULES.map((mod) => {
                const active = activeModuleSlug === mod.slug;
                return (
                  <Link
                    key={mod.id}
                    to={`/paths?module=${encodeURIComponent(mod.slug)}`}
                    onMouseEnter={() => setActiveModuleSlug(mod.slug)}
                    onMouseLeave={() => setActiveModuleSlug(null)}
                    onFocus={() => setActiveModuleSlug(mod.slug)}
                    onBlur={() => setActiveModuleSlug(null)}
                    className={`transition-colors whitespace-nowrap ${
                      active ? 'text-[#AA88FF] underline' : 'text-[#A3ABCC] hover:text-white'
                    }`}
                  >
                    {String(mod.number).padStart(2, '0')} {mod.shortTitle}
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
      </div>
    </section>
  );
}

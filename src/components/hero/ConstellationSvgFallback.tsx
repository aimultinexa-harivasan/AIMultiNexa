import type { CoreModule } from '@shared/schema';

interface StaticNode {
  id: string;
  x: number;
  y: number;
  isModule: boolean;
  module?: CoreModule;
}

interface ConstellationSvgFallbackProps {
  modules: CoreModule[];
  activeModuleSlug: string | null;
  onSelectModule: (slug: string | null) => void;
}

const MODULE_POSITIONS: Array<[number, number]> = [
  [50, 14],
  [76, 22],
  [88, 44],
  [80, 70],
  [58, 84],
  [34, 82],
  [14, 66],
  [12, 38],
  [26, 20],
  [52, 48],
];

const AMBIENT_NODES: Array<[number, number]> = [
  [20, 12], [42, 8], [66, 10], [88, 16], [94, 30], [92, 58], [86, 82],
  [70, 90], [46, 92], [22, 86], [8, 76], [6, 52], [8, 26], [34, 34],
  [44, 28], [60, 26], [70, 38], [68, 54], [58, 66], [42, 68], [28, 54],
  [26, 40], [38, 50], [64, 72], [78, 54], [48, 34], [58, 40], [40, 20],
];

const STATIC_NODES: StaticNode[] = [
  ...AMBIENT_NODES.map(([x, y], idx) => ({
    id: `amb-${idx}`,
    x,
    y,
    isModule: false,
  })),
];

const EDGES: Array<[number, number, string?]> = [];
// Connect ambient nodes softly
for (let i = 0; i < AMBIENT_NODES.length; i++) {
  for (let j = i + 1; j < AMBIENT_NODES.length; j++) {
    const dx = AMBIENT_NODES[i][0] - AMBIENT_NODES[j][0];
    const dy = AMBIENT_NODES[i][1] - AMBIENT_NODES[j][1];
    if (Math.hypot(dx, dy) < 22) {
      EDGES.push([i, j]);
    }
  }
}

export function ConstellationSvgFallback({
  modules,
  activeModuleSlug,
  onSelectModule,
}: ConstellationSvgFallbackProps) {
  return (
    <div className="relative h-full w-full select-none" role="img" aria-label="Learning Constellation diagram connecting 10 AIMultiNexa modules">
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="constellation-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#2563EB" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#070C24" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="edge-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.65" />
          </linearGradient>
        </defs>

        <circle cx="50" cy="50" r="46" fill="url(#constellation-glow)" />

        {/* Ambient links */}
        {EDGES.map(([a, b], idx) => (
          <line
            key={`amb-e-${idx}`}
            x1={STATIC_NODES[a].x}
            y1={STATIC_NODES[a].y}
            x2={STATIC_NODES[b].x}
            y2={STATIC_NODES[b].y}
            stroke="#2563EB"
            strokeOpacity="0.22"
            strokeWidth="0.22"
          />
        ))}

        {/* Inter-module links */}
        {modules.map((mod, idx) => {
          const [x1, y1] = MODULE_POSITIONS[idx] ?? [50, 50];
          const nextIdx = (idx + 1) % modules.length;
          const [x2, y2] = MODULE_POSITIONS[nextIdx] ?? [50, 50];
          const [x3, y3] = MODULE_POSITIONS[9];
          const highlighted =
            activeModuleSlug === mod.slug ||
            activeModuleSlug === modules[nextIdx]?.slug;
          return (
            <g key={`mod-edge-${mod.id}`}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={highlighted ? '#AA88FF' : 'url(#edge-grad)'}
                strokeOpacity={highlighted ? 0.95 : 0.4}
                strokeWidth={highlighted ? 0.55 : 0.28}
              />
              {idx !== 9 && (
                <line
                  x1={x1}
                  y1={y1}
                  x2={x3}
                  y2={y3}
                  stroke={activeModuleSlug === mod.slug ? '#AA88FF' : '#7C3AED'}
                  strokeOpacity={activeModuleSlug === mod.slug ? 0.85 : 0.2}
                  strokeWidth={activeModuleSlug === mod.slug ? 0.45 : 0.2}
                />
              )}
            </g>
          );
        })}

        {/* Ambient small nodes */}
        {AMBIENT_NODES.map(([x, y], idx) => (
          <circle
            key={`amb-n-${idx}`}
            cx={x}
            cy={y}
            r={idx % 3 === 0 ? 0.7 : 0.48}
            fill={idx % 4 === 0 ? '#AA88FF' : '#2563EB'}
            fillOpacity="0.65"
          />
        ))}

        {/* 10 Module nodes */}
        {modules.map((mod, idx) => {
          const [x, y] = MODULE_POSITIONS[idx] ?? [50, 50];
          const active = activeModuleSlug === mod.slug;
          return (
            <g
              key={mod.id}
              onMouseEnter={() => onSelectModule(mod.slug)}
              onMouseLeave={() => onSelectModule(null)}
              className="cursor-pointer"
            >
              <circle
                cx={x}
                cy={y}
                r={active ? 4.4 : 3.2}
                fill={active ? '#AA88FF' : '#7C3AED'}
                fillOpacity={active ? 0.34 : 0.22}
              />
              <circle
                cx={x}
                cy={y}
                r={active ? 1.9 : 1.45}
                fill={active ? '#AA88FF' : idx % 2 === 0 ? '#2563EB' : '#7C3AED'}
                stroke="#F4F6FC"
                strokeWidth="0.3"
              />
            </g>
          );
        })}
      </svg>

      {/* Readable HTML labels positioned over the SVG fallback nodes */}
      {modules.map((mod, idx) => {
        const [x, y] = MODULE_POSITIONS[idx] ?? [50, 50];
        const active = activeModuleSlug === mod.slug;
        return (
          <button
            key={mod.id}
            type="button"
            onMouseEnter={() => onSelectModule(mod.slug)}
            onMouseLeave={() => onSelectModule(null)}
            onFocus={() => onSelectModule(mod.slug)}
            onBlur={() => onSelectModule(null)}
            onClick={() => onSelectModule(mod.slug)}
            style={{ left: `${x}%`, top: `${y}%` }}
            className={`absolute -translate-x-1/2 translate-y-2.5 rounded px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
              active
                ? 'bg-[#202A52] text-[#F4F6FC]'
                : 'bg-[#070C24]/85 text-[#A3ABCC] hover:text-white'
            }`}
          >
            {String(mod.number).padStart(2, '0')} · {mod.shortTitle}
          </button>
        );
      })}
    </div>
  );
}

import type * as ThreeTypes from 'three';
import type { CoreModule } from '@shared/schema';

export interface ProjectedModuleLabel {
  id: string;
  slug: string;
  x: number;
  y: number;
  depth: number; // 0 = back, 1 = front
  visible: boolean;
}

export interface ConstellationController {
  setActiveModule: (slug: string | null) => void;
  setScrollFade: (progress: number) => void;
  dispose: () => void;
}

interface EdgeRecord {
  a: number;
  b: number;
  baseColor: [number, number, number];
  involvesModule: number[]; // indices of module nodes (0..9)
  isBridge: boolean;
}

interface PulseState {
  edgeIndex: number;
  t: number;
  speed: number;
  direction: 1 | -1;
}

const MAX_ACTIVE_PULSES = 8;
const ROTATION_PERIOD_SEC = 90;

function detectWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (!gl) return { supported: false, isSoftwareGl: false };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return {
      supported: true,
      isSoftwareGl: /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu),
    };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

function createSoftDiscTexture(THREE: typeof ThreeTypes): ThreeTypes.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(220, 210, 255, 0.88)');
    grad.addColorStop(0.62, 'rgba(124, 58, 237, 0.25)');
    grad.addColorStop(1, 'rgba(37, 99, 235, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export async function mountConstellationHero(
  container: HTMLElement,
  modules: CoreModule[],
  options: {
    reducedMotion: boolean;
    onLabelsUpdate: (labels: ProjectedModuleLabel[]) => void;
    onHoverModule?: (slug: string | null) => void;
    onSelectModule?: (slug: string) => void;
  },
): Promise<ConstellationController | null> {
  const probe = detectWebGL();
  if (!probe.supported) {
    return null;
  }

  const THREE = await import('three');
  const isSoftwareGl = probe.isSoftwareGl;

  let renderer: ThreeTypes.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(container.clientWidth || 640, container.clientHeight || 520);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x070c24, 0);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    36,
    (container.clientWidth || 640) / Math.max(container.clientHeight || 520, 1),
    0.1,
    100,
  );
  camera.position.set(0, 0.15, 7.6);
  camera.lookAt(0, 0, 0);

  const networkGroup = new THREE.Group();
  scene.add(networkGroup);

  const blue = new THREE.Color('#2563EB');
  const violet = new THREE.Color('#7C3AED');
  const lavender = new THREE.Color('#AA88FF');
  const brightWhite = new THREE.Color('#EAE4FF');
  const tmpColor = new THREE.Color();

  // Deterministic PRNG for stable, balanced constellation layout
  let seed = 918273;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Build 10 module nodes on a loose Fibonacci sphere
  const radiusBase = 2.12;
  const nodePositions: ThreeTypes.Vector3[] = [];
  const moduleNodes: ThreeTypes.Mesh[] = [];
  const moduleGlows: ThreeTypes.Sprite[] = [];
  const discTexture = createSoftDiscTexture(THREE);

  const moduleCount = modules.length;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  const coreGeo = new THREE.SphereGeometry(0.115, 20, 20);
  const coreMaterials: ThreeTypes.MeshBasicMaterial[] = [];

  modules.forEach((mod, i) => {
    const y = 1 - (i / Math.max(moduleCount - 1, 1)) * 2;
    const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i + 0.45;
    const radialJitter = 0.86 + (i % 3) * 0.08;
    const pos = new THREE.Vector3(
      Math.cos(theta) * rAtY * radiusBase * radialJitter,
      y * radiusBase * 0.88,
      Math.sin(theta) * rAtY * radiusBase * radialJitter,
    );
    nodePositions.push(pos);

    const mixT = i / Math.max(moduleCount - 1, 1);
    const nodeColor = blue.clone().lerp(violet, mixT);
    const mat = new THREE.MeshBasicMaterial({ color: nodeColor.clone().lerp(lavender, 0.25) });
    coreMaterials.push(mat);

    const mesh = new THREE.Mesh(coreGeo, mat);
    mesh.position.copy(pos);
    mesh.userData = { moduleSlug: mod.slug, moduleIndex: i };
    networkGroup.add(mesh);
    moduleNodes.push(mesh);

    const spriteMat = new THREE.SpriteMaterial({
      map: discTexture,
      color: nodeColor.clone().lerp(lavender, 0.55),
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glow = new THREE.Sprite(spriteMat);
    glow.position.copy(pos);
    glow.scale.set(0.76, 0.76, 1);
    networkGroup.add(glow);
    moduleGlows.push(glow);
  });

  // Small ambient nodes: ~220 on desktop, 80 on mobile
  const isMobile = window.innerWidth < 768;
  const ambientCount = isMobile ? 80 : 220;
  const ambientPosArr = new Float32Array(ambientCount * 3);
  const ambientColArr = new Float32Array(ambientCount * 3);
  const ambientSizeArr = new Float32Array(ambientCount);

  for (let i = 0; i < ambientCount; i++) {
    const u = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const shell = 1.05 + Math.pow(rand(), 0.6) * 1.65;
    const sinTheta = Math.sqrt(Math.max(0, 1 - u * u));
    const p = new THREE.Vector3(
      shell * sinTheta * Math.cos(phi),
      shell * u * 0.92,
      shell * sinTheta * Math.sin(phi),
    );
    nodePositions.push(p);

    ambientPosArr[i * 3] = p.x;
    ambientPosArr[i * 3 + 1] = p.y;
    ambientPosArr[i * 3 + 2] = p.z;

    const cT = rand();
    tmpColor.copy(blue).lerp(violet, cT);
    if (rand() > 0.86) tmpColor.lerp(lavender, 0.85);
    ambientColArr[i * 3] = tmpColor.r;
    ambientColArr[i * 3 + 1] = tmpColor.g;
    ambientColArr[i * 3 + 2] = tmpColor.b;
    ambientSizeArr[i] = 0.045 + rand() * 0.05;
  }

  const ambientGeo = new THREE.BufferGeometry();
  ambientGeo.setAttribute('position', new THREE.BufferAttribute(ambientPosArr, 3));
  ambientGeo.setAttribute('color', new THREE.BufferAttribute(ambientColArr, 3));

  const ambientMat = new THREE.PointsMaterial({
    size: isMobile ? 0.08 : 0.068,
    map: discTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const ambientPoints = new THREE.Points(ambientGeo, ambientMat);
  networkGroup.add(ambientPoints);

  // Build nearest-neighbor links for all nodes + backbone links between modules
  const edges: EdgeRecord[] = [];
  const edgeKeys = new Set<string>();
  const addEdge = (a: number, b: number, isBridge = false) => {
    if (a === b) return;
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const key = `${lo}:${hi}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);

    const involvesModule: number[] = [];
    if (lo < moduleCount) involvesModule.push(lo);
    if (hi < moduleCount) involvesModule.push(hi);

    const t = ((lo + hi) % 23) / 22;
    tmpColor.copy(blue).lerp(violet, t);
    if (isBridge) tmpColor.lerp(lavender, 0.3);

    edges.push({
      a: lo,
      b: hi,
      baseColor: [tmpColor.r, tmpColor.g, tmpColor.b],
      involvesModule,
      isBridge,
    });
  };

  // Connect each module node to its 3 closest other module nodes to clearly show skill progression
  for (let i = 0; i < moduleCount; i++) {
    const dists: Array<{ idx: number; d: number }> = [];
    for (let j = 0; j < moduleCount; j++) {
      if (i === j) continue;
      dists.push({ idx: j, d: nodePositions[i].distanceToSquared(nodePositions[j]) });
    }
    dists.sort((x, y) => x.d - y.d);
    for (let k = 0; k < 3; k++) {
      addEdge(i, dists[k].idx, true);
    }
  }

  // Connect each node to its 2 nearest neighbors
  const maxNeighbors = isMobile ? 2 : 2;
  for (let i = 0; i < nodePositions.length; i++) {
    const candidates: Array<{ idx: number; d: number }> = [];
    for (let j = 0; j < nodePositions.length; j++) {
      if (i === j) continue;
      const d = nodePositions[i].distanceToSquared(nodePositions[j]);
      if (d < 1.35) {
        candidates.push({ idx: j, d });
      }
    }
    candidates.sort((x, y) => x.d - y.d);
    const take = Math.min(maxNeighbors, candidates.length);
    for (let k = 0; k < take; k++) {
      addEdge(i, candidates[k].idx, i < moduleCount || candidates[k].idx < moduleCount);
    }
  }

  const linePositions = new Float32Array(edges.length * 6);
  const lineColors = new Float32Array(edges.length * 6);
  edges.forEach((edge, i) => {
    const pA = nodePositions[edge.a];
    const pB = nodePositions[edge.b];
    const o = i * 6;
    linePositions[o] = pA.x;
    linePositions[o + 1] = pA.y;
    linePositions[o + 2] = pA.z;
    linePositions[o + 3] = pB.x;
    linePositions[o + 4] = pB.y;
    linePositions[o + 5] = pB.z;

    const scale = edge.isBridge ? 0.55 : 0.24;
    lineColors[o] = edge.baseColor[0] * scale;
    lineColors[o + 1] = edge.baseColor[1] * scale;
    lineColors[o + 2] = edge.baseColor[2] * scale;
    lineColors[o + 3] = edge.baseColor[0] * scale;
    lineColors[o + 4] = edge.baseColor[1] * scale;
    lineColors[o + 5] = edge.baseColor[2] * scale;
  });

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
  const lineColorAttr = new THREE.BufferAttribute(lineColors, 3);
  lineGeo.setAttribute('color', lineColorAttr);

  const lineMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const lineSegments = new THREE.LineSegments(lineGeo, lineMat);
  networkGroup.add(lineSegments);

  // Light pulses traveling along links (strictly capped at 8 simultaneous pulses)
  const moduleEdgeIndices = edges
    .map((e, idx) => (e.isBridge ? idx : -1))
    .filter((idx) => idx >= 0);
  const pulsePool = moduleEdgeIndices.length > 0 ? moduleEdgeIndices : edges.map((_, i) => i);

  const pulses: PulseState[] = [];
  for (let i = 0; i < MAX_ACTIVE_PULSES; i++) {
    pulses.push({
      edgeIndex: pulsePool[i % pulsePool.length],
      t: rand(),
      speed: 0.28 + rand() * 0.3,
      direction: rand() > 0.5 ? 1 : -1,
    });
  }

  const pulsePosArr = new Float32Array(MAX_ACTIVE_PULSES * 3);
  const pulseColArr = new Float32Array(MAX_ACTIVE_PULSES * 3);
  for (let i = 0; i < MAX_ACTIVE_PULSES; i++) {
    const c = i % 2 === 0 ? lavender : brightWhite;
    pulseColArr[i * 3] = c.r;
    pulseColArr[i * 3 + 1] = c.g;
    pulseColArr[i * 3 + 2] = c.b;
  }

  const pulseGeo = new THREE.BufferGeometry();
  const pulsePosAttr = new THREE.BufferAttribute(pulsePosArr, 3);
  pulseGeo.setAttribute('position', pulsePosAttr);
  pulseGeo.setAttribute('color', new THREE.BufferAttribute(pulseColArr, 3));

  const pulseMat = new THREE.PointsMaterial({
    size: 0.24,
    map: discTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pulsePoints = new THREE.Points(pulseGeo, pulseMat);
  networkGroup.add(pulsePoints);

  // Reusable math objects (zero GC inside animation loop)
  const _proj = new THREE.Vector3();
  const _edgeMid = new THREE.Vector3();
  const _pointerNdc = new THREE.Vector2(0, 0);
  const _pointerActive = { inside: false };
  const raycaster = new THREE.Raycaster();
  const pointerWorldNdc = new THREE.Vector2(-10, -10);

  let activeModuleSlug: string | null = null;
  let hoveredRaySlug: string | null = null;
  let scrollFade = 0;
  let baseRotationY = 0;
  let tiltX = 0;
  let tiltY = 0;
  let lastWidth = container.clientWidth || 640;
  let lastHeight = Math.max(container.clientHeight || 520, 1);

  const updateEdgeColors = () => {
    const activeIndex = activeModuleSlug
      ? modules.findIndex((m) => m.slug === activeModuleSlug)
      : -1;

    for (let i = 0; i < edges.length; i++) {
      const edge = edges[i];
      const o = i * 6;
      const isConnectedToActive =
        activeIndex >= 0 && edge.involvesModule.includes(activeIndex);

      let brightBoost = 0;
      if (_pointerActive.inside && activeIndex < 0) {
        const pA = nodePositions[edge.a];
        const pB = nodePositions[edge.b];
        _edgeMid.addVectors(pA, pB).multiplyScalar(0.5);
        _edgeMid.applyMatrix4(networkGroup.matrixWorld);
        _edgeMid.project(camera);
        const dist = Math.hypot(_edgeMid.x - pointerWorldNdc.x, _edgeMid.y - pointerWorldNdc.y);
        if (dist < 0.55) {
          brightBoost = (1 - dist / 0.55) * 0.65;
        }
      }

      if (isConnectedToActive) {
        const r = lavender.r;
        const g = lavender.g;
        const b = lavender.b;
        lineColors[o] = r;
        lineColors[o + 1] = g;
        lineColors[o + 2] = b;
        lineColors[o + 3] = r;
        lineColors[o + 4] = g;
        lineColors[o + 5] = b;
      } else {
        const dim = activeIndex >= 0 ? 0.42 : 1;
        const baseScale = (edge.isBridge ? 0.55 : 0.24) * dim + brightBoost;
        lineColors[o] = Math.min(1, edge.baseColor[0] * baseScale + lavender.r * brightBoost * 0.4);
        lineColors[o + 1] = Math.min(1, edge.baseColor[1] * baseScale + lavender.g * brightBoost * 0.4);
        lineColors[o + 2] = Math.min(1, edge.baseColor[2] * baseScale + lavender.b * brightBoost * 0.4);
        lineColors[o + 3] = lineColors[o];
        lineColors[o + 4] = lineColors[o + 1];
        lineColors[o + 5] = lineColors[o + 2];
      }
    }
    lineColorAttr.needsUpdate = true;

    // Update module node glow emphasis
    for (let i = 0; i < modules.length; i++) {
      const mod = modules[i];
      const isSelected = activeModuleSlug === mod.slug;
      const connected =
        activeIndex >= 0 &&
        edges.some(
          (e) => e.involvesModule.includes(activeIndex) && e.involvesModule.includes(i),
        );
      const glow = moduleGlows[i];
      const mat = coreMaterials[i];
      if (isSelected) {
        glow.scale.set(1.22, 1.22, 1);
        glow.material.opacity = 1;
        mat.color.copy(brightWhite);
      } else if (connected) {
        glow.scale.set(0.92, 0.92, 1);
        glow.material.opacity = 0.88;
        mat.color.copy(lavender);
      } else {
        const dimFactor = activeIndex >= 0 ? 0.35 : 0.72;
        glow.scale.set(0.74, 0.74, 1);
        glow.material.opacity = dimFactor;
        const mixT = i / Math.max(moduleCount - 1, 1);
        mat.color.copy(blue).lerp(violet, mixT).lerp(lavender, 0.25);
      }
    }
  };

  const projectLabels = () => {
    const labels: ProjectedModuleLabel[] = [];
    for (let i = 0; i < modules.length; i++) {
      const mod = modules[i];
      _proj.copy(nodePositions[i]).applyMatrix4(networkGroup.matrixWorld);
      const worldZ = _proj.z;
      _proj.project(camera);
      const sx = (_proj.x * 0.5 + 0.5) * lastWidth;
      const sy = (-_proj.y * 0.5 + 0.5) * lastHeight;
      const depth = THREE.MathUtils.clamp((worldZ + 2.4) / 4.8, 0, 1);
      labels.push({
        id: mod.id,
        slug: mod.slug,
        x: sx,
        y: sy,
        depth,
        visible: _proj.z < 1 && sx > -40 && sx < lastWidth + 40 && sy > -40 && sy < lastHeight + 40,
      });
    }
    options.onLabelsUpdate(labels);
  };

  const onPointerMove = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const inside =
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom;
    _pointerActive.inside = inside;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    _pointerNdc.set(
      THREE.MathUtils.clamp(nx, -1, 1),
      THREE.MathUtils.clamp(ny, -1, 1),
    );
    pointerWorldNdc.set(nx, ny);

    if (inside) {
      raycaster.setFromCamera(pointerWorldNdc, camera);
      const hits = raycaster.intersectObjects(moduleNodes, false);
      const hitSlug = (hits[0]?.object?.userData?.moduleSlug as string | undefined) ?? null;
      if (hitSlug !== hoveredRaySlug) {
        hoveredRaySlug = hitSlug;
        container.style.cursor = hitSlug ? 'pointer' : 'default';
        options.onHoverModule?.(hitSlug);
      }
    } else if (hoveredRaySlug !== null) {
      hoveredRaySlug = null;
      container.style.cursor = 'default';
      options.onHoverModule?.(null);
    }
  };

  const onClick = (e: MouseEvent) => {
    const rect = container.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointerWorldNdc.set(nx, ny);
    raycaster.setFromCamera(pointerWorldNdc, camera);
    const hits = raycaster.intersectObjects(moduleNodes, false);
    const hitSlug = hits[0]?.object?.userData?.moduleSlug as string | undefined;
    if (hitSlug) {
      options.onSelectModule?.(hitSlug);
    }
  };

  const onResize = () => {
    const w = container.clientWidth || 640;
    const h = Math.max(container.clientHeight || 520, 1);
    lastWidth = w;
    lastHeight = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    projectLabels();
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  container.addEventListener('click', onClick);
  window.addEventListener('resize', onResize, { passive: true });

  let disposed = false;
  let isVisible = true;
  let isTabVisible = !document.hidden;
  let frameId = 0;
  let lastTime = performance.now();
  const gl = renderer.getContext() as WebGL2RenderingContext;

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = Boolean(entries[0]?.isIntersecting);
      if (isVisible && isTabVisible && !options.reducedMotion && !frameId && !disposed) {
        lastTime = performance.now();
        scheduleNext();
      }
    },
    { threshold: 0.02 },
  );
  observer.observe(container);

  const onVisibility = () => {
    isTabVisible = !document.hidden;
    if (isVisible && isTabVisible && !options.reducedMotion && !frameId && !disposed) {
      lastTime = performance.now();
      scheduleNext();
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  const afterDraw = (cb: () => void) => {
    if (typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  };

  const renderFrame = (dt: number) => {
    const pausedByHover = activeModuleSlug !== null;
    if (!options.reducedMotion && !pausedByHover) {
      baseRotationY += (dt * Math.PI * 2) / ROTATION_PERIOD_SEC;
    }

    const targetTiltX = _pointerActive.inside ? -_pointerNdc.y * 0.2 : 0;
    const targetTiltY = _pointerActive.inside ? _pointerNdc.x * 0.24 : 0;
    const damp = options.reducedMotion ? 1 : 1 - Math.exp(-4.5 * dt);
    tiltX = THREE.MathUtils.lerp(tiltX, targetTiltX, damp);
    tiltY = THREE.MathUtils.lerp(tiltY, targetTiltY, damp);

    networkGroup.rotation.set(tiltX, baseRotationY + tiltY, Math.sin(baseRotationY * 0.5) * 0.04);
    networkGroup.updateMatrixWorld();

    // Update up to 8 traveling light pulses
    for (let i = 0; i < MAX_ACTIVE_PULSES; i++) {
      const p = pulses[i];
      if (!options.reducedMotion && !pausedByHover) {
        p.t += p.speed * dt;
        if (p.t > 1) {
          p.t = 0;
          p.edgeIndex = pulsePool[Math.floor(rand() * pulsePool.length)];
          p.direction = rand() > 0.5 ? 1 : -1;
        }
      }
      const edge = edges[p.edgeIndex];
      const u = p.direction === 1 ? p.t : 1 - p.t;
      const pA = nodePositions[edge.a];
      const pB = nodePositions[edge.b];
      pulsePosArr[i * 3] = THREE.MathUtils.lerp(pA.x, pB.x, u);
      pulsePosArr[i * 3 + 1] = THREE.MathUtils.lerp(pA.y, pB.y, u);
      pulsePosArr[i * 3 + 2] = THREE.MathUtils.lerp(pA.z, pB.z, u);
    }
    pulsePosAttr.needsUpdate = true;
    pulsePoints.visible = !options.reducedMotion;

    const fadeOpacity = 1 - scrollFade * 0.72;
    lineMat.opacity = 0.9 * fadeOpacity;
    ambientMat.opacity = 0.78 * fadeOpacity;
    pulseMat.opacity = 0.95 * fadeOpacity;

    updateEdgeColors();
    renderer.render(scene, camera);
    projectLabels();
  };

  const scheduleNext = () => {
    if (disposed || options.reducedMotion || !isVisible || !isTabVisible) {
      frameId = 0;
      return;
    }
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  };

  const tick = () => {
    if (disposed || options.reducedMotion || !isVisible || !isTabVisible) {
      frameId = 0;
      return;
    }
    const now = performance.now();
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    renderFrame(dt);
    scheduleNext();
  };

  // Render initial frame immediately
  renderFrame(0.016);
  if (!options.reducedMotion) {
    scheduleNext();
  }

  return {
    setActiveModule(slug: string | null) {
      activeModuleSlug = slug;
      if (options.reducedMotion && !disposed) {
        renderFrame(0);
      }
    },
    setScrollFade(progress: number) {
      scrollFade = THREE.MathUtils.clamp(progress, 0, 1);
      if (options.reducedMotion && !disposed) {
        renderFrame(0);
      }
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);

      coreGeo.dispose();
      coreMaterials.forEach((m) => m.dispose());
      moduleGlows.forEach((g) => g.material.dispose());
      ambientGeo.dispose();
      ambientMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
      discTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}

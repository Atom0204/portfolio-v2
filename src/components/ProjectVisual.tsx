import { useEffect, useRef, useState } from 'react';
import type { ProjectVisualKind } from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface ProjectVisualProps {
  kind: ProjectVisualKind;
  isHovered: boolean;
  className?: string;
}

export function ProjectVisual({ kind, isHovered, className = 'h-48' }: ProjectVisualProps) {
  switch (kind) {
    case 'node-graph':
      return <NodeGraphPreview isHovered={isHovered} className={className} />;
    case 'telemetry':
      return <TelemetryPreview isHovered={isHovered} className={className} />;
    case 'halftone-grid':
      return <HalftoneGridPreview isHovered={isHovered} className={className} />;
    case 'cli-pipeline':
      return <CliPipelinePreview isHovered={isHovered} className={className} />;
  }
}

function NodeGraphPreview({ isHovered, className }: { isHovered: boolean; className: string }) {
  const [activeNode, setActiveNode] = useState<string>('n2');

  const nodes = [
    { id: 'n1', x: 56, y: 64, label: 'PI CAM' },
    { id: 'n2', x: 162, y: 42, label: 'YOLOv8' },
    { id: 'n3', x: 162, y: 122, label: 'BUFFER' },
    { id: 'n4', x: 274, y: 82, label: '<100MS' },
  ];

  const edges: Array<[string, string]> = [
    ['n1', 'n2'],
    ['n1', 'n3'],
    ['n2', 'n4'],
    ['n3', 'n4'],
  ];

  const getNode = (id: string) => nodes.find((n) => n.id === id)!;

  return (
    <div className={`relative flex w-full flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 ${className}`}>
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono-label text-[10px] text-[var(--color-muted)]">
          EDGE CV // RASPBERRY PI + YOLOv8
        </span>
        <span className="font-mono-label text-[10px] text-[var(--color-ink)]">
          95% ACC · {getNode(activeNode).label}
        </span>
      </div>

      <svg viewBox="0 0 330 160" className="min-h-0 flex-1 w-full" aria-hidden="true">
        {edges.map(([fromId, toId]) => {
          const a = getNode(fromId);
          const b = getNode(toId);
          const highlighted =
            isHovered || activeNode === fromId || activeNode === toId;
          const midX = (a.x + b.x) / 2;
          return (
            <path
              key={`${fromId}-${toId}`}
              d={`M ${a.x} ${a.y} C ${midX} ${a.y}, ${midX} ${b.y}, ${b.x} ${b.y}`}
              fill="none"
              stroke={highlighted ? '#0F0F0F' : 'rgba(15,15,15,0.22)'}
              strokeWidth={highlighted ? 2 : 1.4}
              strokeDasharray={highlighted ? 'none' : '4 3'}
            />
          );
        })}

        {nodes.map((node) => {
          const selected = activeNode === node.id;
          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y})`}
              onMouseEnter={() => setActiveNode(node.id)}
              className="cursor-pointer"
            >
              <rect
                x="-32"
                y="-16"
                width="64"
                height="32"
                rx="16"
                fill={selected ? '#0F0F0F' : '#F2F1ED'}
                stroke="#0F0F0F"
                strokeWidth="1.25"
              />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                fill={selected ? '#FAFAF8' : '#0F0F0F'}
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="500"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function TelemetryPreview({ isHovered, className }: { isHovered: boolean; className: string }) {
  const samples = [18, 22, 19, 25, 21, 34, 28, 23, 20, 46, 31, 24, 19, 22];
  const [scrubIndex, setScrubIndex] = useState<number>(9);

  const width = 320;
  const height = 128;
  const maxVal = 52;

  const points = samples.map((val, idx) => {
    const x = 14 + (idx / (samples.length - 1)) * (width - 28);
    const y = height - 16 - (val / maxVal) * (height - 32);
    return { x, y, val };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath = `M ${points[0].x} ${height - 16} L ${points
    .map((p) => `${p.x} ${p.y}`)
    .join(' L ')} L ${points[points.length - 1].x} ${height - 16} Z`;

  const activePoint = points[scrubIndex] ?? points[0];

  return (
    <div
      className={`relative flex w-full flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[#0F0F0F] p-4 text-[#FAFAF8] ${className}`}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        setScrubIndex(Math.round(ratio * (samples.length - 1)));
      }}
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono-label text-[10px] text-[#B8B8B2]">
          FASTAPI // 4-API ORCHESTRATOR
        </span>
        <span className="font-mono-label text-[10px] text-[#FAFAF8]">
          500+ USERS · {activePoint.val * 10}ms
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="min-h-0 flex-1 w-full" aria-hidden="true">
        {[0.25, 0.5, 0.75].map((step) => {
          const y = 16 + step * (height - 32);
          return (
            <line
              key={step}
              x1="14"
              y1={y}
              x2={width - 14}
              y2={y}
              stroke="rgba(255,255,255,0.12)"
              strokeDasharray="3 3"
            />
          );
        })}

        <path d={areaPath} fill={isHovered ? 'rgba(250,250,248,0.18)' : 'rgba(250,250,248,0.09)'} />
        <polyline
          points={polyline}
          fill="none"
          stroke="#FAFAF8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <line
          x1={activePoint.x}
          y1="14"
          x2={activePoint.x}
          y2={height - 16}
          stroke="rgba(250,250,248,0.45)"
          strokeDasharray="2 2"
        />
        <circle
          cx={activePoint.x}
          cy={activePoint.y}
          r="4.5"
          fill="#0F0F0F"
          stroke="#FAFAF8"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

function HalftoneGridPreview({ isHovered, className }: { isHovered: boolean; className: string }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const hoverRef = useRef(isHovered);
  hoverRef.current = isHovered;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let time = 0.6;
    let rafId = 0;
    let visible = true;

    const render = () => {
      if (width === 0 || height === 0) return;
      ctx.fillStyle = '#FAFAF8';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#0F0F0F';

      const step = 14;
      const cols = Math.max(1, Math.floor((width - 12) / step));
      const rows = Math.max(1, Math.floor((height - 12) / step));
      const offsetX = (width - (cols - 1) * step) * 0.5;
      const offsetY = (height - (rows - 1) * step) * 0.5;

      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * step;
          const y = offsetY + r * step;
          const wave =
            Math.sin(c * 0.45 + time * 1.4) * Math.cos(r * 0.5 - time * 1.1);
          const norm = Math.max(0.14, Math.min(0.95, wave * 0.42 + 0.55));
          const rad = norm * 4.7;
          ctx.moveTo(x + rad, y);
          ctx.arc(x, y, rad, 0, Math.PI * 2);
        }
      }
      ctx.fill();
    };

    const updateSize = () => {
      const rect = wrap.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.floor(rect.width));
      const nextHeight = Math.max(1, Math.floor(rect.height));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);

      if (nextWidth === width && nextHeight === height && nextDpr === dpr) {
        return;
      }

      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      render();
    };

    updateSize();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    resizeObserver?.observe(wrap);

    if (prefersReducedMotion) {
      return () => {
        resizeObserver?.disconnect();
      };
    }

    const tick = () => {
      if (!visible) return;
      time += hoverRef.current ? 0.045 : 0.014;
      render();
      rafId = requestAnimationFrame(tick);
    };

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              visible = entry.isIntersecting;
              if (visible && !rafId) {
                rafId = requestAnimationFrame(tick);
              } else if (!visible && rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { threshold: 0.05 }
          )
        : null;

    intersectionObserver?.observe(wrap);
    rafId = requestAnimationFrame(tick);

    return () => {
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  return (
    <div className={`relative flex w-full flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 ${className}`}>
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono-label text-[10px] text-[var(--color-muted)]">
          OPENCV + CNN // SYMPY ENGINE
        </span>
        <span className="font-mono-label text-[10px] text-[var(--color-ink)]">
          {isHovered ? '89% CLS · 85% SEG' : 'VISION READY'}
        </span>
      </div>
      <div ref={wrapRef} className="min-h-0 flex-1 w-full overflow-hidden rounded-lg">
        <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
      </div>
    </div>
  );
}

function CliPipelinePreview({ isHovered, className }: { isHovered: boolean; className: string }) {
  const [selectedStage, setSelectedStage] = useState<number>(1);

  const stages = [
    { name: 'jwt.verifyScope()', state: 'OWASP', duration: '10–12 APIs' },
    { name: 'tenant.enforceQuota()', state: 'ISOLATED', duration: '20+ ROUTES' },
    { name: 'mongo.commitCrud()', state: 'SOLID', duration: 'ENTERPRISE' },
  ];

  return (
    <div className={`relative flex w-full flex-col justify-between overflow-hidden rounded-xl border border-[var(--color-border)] bg-[#E4E3DE] p-4 ${className}`}>
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono-label text-[10px] text-[var(--color-ink-soft)]">
          DIGIFLUTE // MULTI-TENANT RBAC
        </span>
        <span className="font-mono-label text-[10px] text-[var(--color-ink)]">
          {isHovered ? '20+ SCOPED' : 'PHP + MONGO'}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-2">
        {stages.map((stage, index) => {
          const active = selectedStage === index;
          return (
            <div
              key={stage.name}
              onMouseEnter={() => setSelectedStage(index)}
              className={`flex items-center justify-between rounded-lg border px-3 py-2 transition-colors ${
                active
                  ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-paper)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-mono-label text-[10px] opacity-70">
                  0{index + 1}
                </span>
                <span className="font-mono-label text-xs font-medium">{stage.name}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="font-mono-label text-[10px] opacity-80">{stage.state}</span>
                <span className="font-mono-label text-[10px] opacity-65">{stage.duration}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

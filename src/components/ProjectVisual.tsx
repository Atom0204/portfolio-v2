import { useState } from 'react';
import type { ProjectVisualKind } from '../data/portfolio';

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
      return <MathSolverPreview isHovered={isHovered} className={className} />;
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

function MathSolverPreview({ isHovered, className }: { isHovered: boolean; className: string }) {
  const [activeNode, setActiveNode] = useState<string>('parser');

  const nodes = [
    { id: 'input', x: 64, y: 88, label: '"2x + 3 = 11"', caption: 'PLAIN ENGLISH' },
    { id: 'parser', x: 180, y: 44, label: 'NLP PARSER', caption: '' },
    { id: 'steps', x: 180, y: 134, label: 'STEPS', caption: '' },
    { id: 'solved', x: 296, y: 88, label: 'x = 4', caption: 'SOLVED' },
  ];

  const edges: Array<[string, string]> = [
    ['input', 'parser'],
    ['parser', 'solved'],
    ['input', 'steps'],
    ['steps', 'solved'],
  ];

  const getNode = (id: string) => nodes.find((n) => n.id === id)!;

  return (
    <div
      className={`relative flex w-full flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 ${className}`}
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="font-mono-label truncate text-[10px] text-[var(--color-muted)]">
          <span className="text-[#4B6B82]">MATH AI</span> // NLP + SYMPY
        </span>
        <span className="font-mono-label shrink-0 text-[10px] text-[var(--color-ink)]">
          STEP-BY-STEP · NL INPUT
        </span>
      </div>

      <svg
        viewBox="0 0 360 176"
        preserveAspectRatio="xMidYMid meet"
        className="min-h-0 w-full flex-1"
        aria-hidden="true"
      >
        {edges.map(([fromId, toId]) => {
          const a = getNode(fromId);
          const b = getNode(toId);
          const highlighted =
            isHovered || activeNode === fromId || activeNode === toId;
          const startX = a.x === 64 ? a.x + 26 : a.x + 48;
          const endX = b.x === 296 ? b.x - 26 : b.x - 48;
          const midX = (startX + endX) / 2;
          return (
            <path
              key={`${fromId}-${toId}`}
              d={`M ${startX} ${a.y} C ${midX} ${a.y}, ${midX} ${b.y}, ${endX} ${b.y}`}
              fill="none"
              stroke={highlighted ? '#0F0F0F' : 'rgba(15,15,15,0.28)'}
              strokeWidth={highlighted ? 2 : 1.5}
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
              {node.caption && (
                <text
                  x="0"
                  y="-24"
                  textAnchor="middle"
                  fill="#6E6E6A"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="500"
                  letterSpacing="0.8"
                >
                  {node.caption}
                </text>
              )}
              <rect
                x="-48"
                y="-17"
                width="96"
                height="34"
                rx="17"
                fill={selected ? '#0F0F0F' : '#F2F1ED'}
                stroke="#0F0F0F"
                strokeWidth="1.5"
              />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                fill={selected ? '#FAFAF8' : '#0F0F0F'}
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="600"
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

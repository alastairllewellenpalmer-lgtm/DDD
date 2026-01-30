'use client';

import { useEffect, useState } from 'react';

const STAGE_COLORS = [
  '#A855F7', // Awareness - purple-500
  '#9333EA', // Outreach - purple-600
  '#7C3AED', // Engagement - violet-600
  '#6D28D9', // Pipeline - violet-700
  '#5B21B6', // Trial - violet-800
  '#4C1D95', // Close - violet-900
  '#3B0764', // Expand - purple-950
];

function formatNum(n) {
  if (n === null || n === undefined) return '-';
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  if (Number.isInteger(n)) return n.toString();
  return n.toFixed(1);
}

function getStatus(value, target, direction) {
  if (value === null || value === undefined) return 'none';
  const pct = (value / target) * 100;
  if (direction === 'Lower is better') {
    if (value <= target) return 'hit';
    if (value <= target * 1.4) return 'close';
    return 'behind';
  }
  if (pct >= 100) return 'hit';
  if (pct >= 60) return 'close';
  return 'behind';
}

function getTrendIcon(trend) {
  if (trend?.includes('Up')) return '↑';
  if (trend?.includes('Down')) return '↓';
  if (trend?.includes('Flat')) return '→';
  return '';
}

function getTrendColor(trend) {
  if (trend?.includes('Up')) return 'text-emerald-400';
  if (trend?.includes('Down')) return 'text-red-400';
  return 'text-gray-400';
}

const STATUS_STYLES = {
  hit: { text: 'text-emerald-400', bar: 'bg-emerald-500', glow: 'shadow-emerald-500/20' },
  close: { text: 'text-amber-400', bar: 'bg-amber-500', glow: 'shadow-amber-500/20' },
  behind: { text: 'text-red-400', bar: 'bg-red-500', glow: 'shadow-red-500/20' },
  none: { text: 'text-gray-500', bar: 'bg-gray-600', glow: '' },
};

// Mini sparkline component
function Sparkline({ data, color }) {
  if (!data || data.length < 2) return null;
  
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const height = 20;
  const width = 50;
  const padding = 2;
  
  const points = data.map((val, i) => {
    const x = padding + (i / (data.length - 1)) * (width - padding * 2);
    const y = height - padding - ((val - min) / range) * (height - padding * 2);
    return `${x},${y}`;
  }).join(' ');
  
  return (
    <svg width={width} height={height} className="opacity-60">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

// Metric card component with hover
function MetricCard({ m, stageColor, isFirstRow }) {
  const [isHovered, setIsHovered] = useState(false);
  
  const status = getStatus(m.thisWeek, m.target, m.direction);
  const styles = STATUS_STYLES[status];
  const pct = m.target ? Math.min((m.thisWeek / m.target) * 100, 100) : 0;
  const vsTarget = m.target ? ((m.thisWeek / m.target) * 100).toFixed(0) : 0;

  return (
    <div
      className={`
        relative bg-[#1A1225] rounded-lg p-3 border border-[#2D2440]
        transition-all duration-200 ease-out cursor-pointer
        ${isHovered ? 'border-purple-500/50 shadow-lg shadow-purple-500/10 scale-[1.02]' : ''}
      `}
      style={{ zIndex: isHovered ? 40 : 1 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Metric name */}
      <div className="flex items-center justify-between mb-2">
        <div className="text-[10px] text-gray-500 uppercase tracking-wider truncate flex-1">
          {m.label}
        </div>
        {m.trend && (
          <span className={`text-xs ml-1 ${getTrendColor(m.trend)}`}>
            {getTrendIcon(m.trend)}
          </span>
        )}
      </div>

      {/* This week value */}
      <div className="flex items-baseline gap-1.5 mb-1">
        <span className={`text-2xl font-bold ${styles.text} transition-all duration-200`}>
          {formatNum(m.thisWeek)}
        </span>
        <span className="text-xs text-gray-600">/ {formatNum(m.target)}</span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-[#2D2440] rounded-full overflow-hidden mb-2">
        <div
          className={`h-full rounded-full ${styles.bar} transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Bottom row: avg + sparkline */}
      <div className="flex items-center justify-between">
        <div className="text-[10px] text-gray-600">4-wk avg: {formatNum(m.avg)}</div>
        {m.history && m.history.length > 1 && (
          <Sparkline data={m.history} color={stageColor} />
        )}
      </div>

      {/* Hover tooltip - positioned based on row */}
      {isHovered && (
        <div 
          className={`absolute left-0 right-0 rounded-lg p-3 shadow-2xl z-50
            ${isFirstRow ? 'top-full mt-2' : 'bottom-full mb-2'}`}
          style={{ backgroundColor: '#0F0A1A', border: '1px solid rgba(168, 85, 247, 0.4)' }}
        >
          {/* Performance badge */}
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              status === 'hit' ? 'bg-emerald-500/20 text-emerald-400' :
              status === 'close' ? 'bg-amber-500/20 text-amber-400' :
              'bg-red-500/20 text-red-400'
            }`}>
              {vsTarget}% of target
            </span>
            {m.onTrack && (
              <span className="text-[10px] text-gray-500">
                {m.onTrack}
              </span>
            )}
          </div>
          
          {/* Owner */}
          {m.owner && (
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[10px] text-gray-600 uppercase">Owner</span>
              <span className="text-xs text-gray-300">{m.owner}</span>
            </div>
          )}
          
          {/* Notes */}
          {m.notes && (
            <div className="mt-2 pt-2 border-t border-[#2D2440]">
              <p className="text-[10px] text-gray-400 leading-relaxed">{m.notes}</p>
            </div>
          )}
          
          {/* Direction indicator */}
          <div className="mt-2 text-[9px] text-gray-600">
            {m.direction}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Funnel() {
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/pulse');
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setStages(data);
        setLastUpdated(new Date());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F0A1A] flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0F0A1A] flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 mb-2">Failed to load data</div>
          <button
            onClick={() => window.location.reload()}
            className="text-xs text-purple-400 hover:text-purple-300 border border-purple-800 px-3 py-1.5 rounded"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F0A1A] p-6 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-white">Weekly Pulse</h1>
            <p className="text-sm text-gray-500">
              {lastUpdated && `Updated ${lastUpdated.toLocaleTimeString()}`}
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="text-xs text-purple-400 hover:text-purple-300 hover:bg-purple-500/10 border border-purple-800 px-3 py-1.5 rounded transition-colors"
          >
            ↻ Refresh
          </button>
        </div>

        {/* Horizontal Funnel - Tapered SVG with Guide Line */}
        <div className="mb-6">
          <svg viewBox="0 0 1000 110" className="w-full" preserveAspectRatio="xMidYMid meet">
            {(() => {
              // Calculate actual performance ratios for dynamic funnel height
              const stagePerformance = stages.map(stage => {
                const avgPct = stage.metrics.reduce((sum, m) => sum + (m.target ? (m.thisWeek / m.target) * 100 : 0), 0) / (stage.metrics.length || 1);
                return Math.min(avgPct, 150); // Cap at 150%
              });
              
              // Target heights (ideal funnel shape based on typical conversion)
              const targetHeights = [90, 77, 63, 50, 36, 25, 18];
              
              // Actual heights based on performance (blend of target shape and performance)
              const actualHeights = targetHeights.map((h, i) => {
                const perf = stagePerformance[i] || 100;
                return Math.max(18, Math.min(90, h * (perf / 100)));
              });
              
              const xPositions = [0, 160, 300, 440, 580, 690, 820];
              const widths = [160, 140, 140, 140, 110, 130, 180];
              const centerY = 50;
              
              return (
                <>
                  {/* Target guide lines */}
                  <path
                    d={stages.map((_, i) => {
                      const x = xPositions[i];
                      const w = widths[i];
                      const y = centerY - targetHeights[i] / 2;
                      const nextY = centerY - targetHeights[Math.min(i + 1, targetHeights.length - 1)] / 2;
                      return i === 0 ? `M ${x} ${y} L ${x + w} ${nextY}` : `L ${x + w} ${nextY}`;
                    }).join(' ')}
                    fill="none"
                    stroke="rgba(168, 85, 247, 0.3)"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                  <path
                    d={stages.map((_, i) => {
                      const x = xPositions[i];
                      const w = widths[i];
                      const y = centerY + targetHeights[i] / 2;
                      const nextY = centerY + targetHeights[Math.min(i + 1, targetHeights.length - 1)] / 2;
                      return i === 0 ? `M ${x} ${y} L ${x + w} ${nextY}` : `L ${x + w} ${nextY}`;
                    }).join(' ')}
                    fill="none"
                    stroke="rgba(168, 85, 247, 0.3)"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                  
                  {/* Actual funnel segments */}
                  {stages.map((stage, i) => {
                    const x = xPositions[i];
                    const w = widths[i];
                    const h1 = actualHeights[i];
                    const h2 = actualHeights[Math.min(i + 1, actualHeights.length - 1)];
                    const y1 = centerY - h1 / 2;
                    const y2 = centerY - h2 / 2;
                    
                    const isLast = i === stages.length - 1;
                    const points = isLast 
                      ? `${x},${y1} ${x + w - 25},${y1} ${x + w},${centerY} ${x + w - 25},${centerY + h1 / 2} ${x},${centerY + h1 / 2}`
                      : `${x},${y1} ${x + w},${y2} ${x + w},${centerY + h2 / 2} ${x},${centerY + h1 / 2}`;
                    
                    const avgPct = stagePerformance[i];
                    
                    return (
                      <g key={stage.name} className="transition-all duration-200 hover:brightness-110">
                        <polygon points={points} fill={STAGE_COLORS[i]} opacity="0.9" />
                        <text x={x + w / 2} y={centerY - 5} fill="white" fontSize="10" fontWeight="500" textAnchor="middle">
                          {stage.name}
                        </text>
                        <text x={x + w / 2} y={centerY + 10} fill="rgba(255,255,255,0.6)" fontSize="9" textAnchor="middle">
                          {avgPct.toFixed(0)}%
                        </text>
                      </g>
                    );
                  })}
                  
                  {/* Legend */}
                  <g transform="translate(900, 5)">
                    <line x1="0" y1="5" x2="20" y2="5" stroke="rgba(168, 85, 247, 0.4)" strokeWidth="2" strokeDasharray="4 2" />
                    <text x="25" y="8" fill="rgba(255,255,255,0.4)" fontSize="8">Target</text>
                  </g>
                </>
              );
            })()}
          </svg>
        </div>

        {/* Metrics Grid */}
        <div
          className="grid gap-3 items-start"
          style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }}
        >
          {stages.map((stage, stageIdx) => (
            <div key={stage.name} className="flex flex-col gap-3">
              {stage.metrics.map((m, idx) => (
                <MetricCard 
                  key={idx} 
                  m={m} 
                  stageColor={STAGE_COLORS[stageIdx]}
                  isFirstRow={idx === 0}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mt-8 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
            <span className="text-gray-500">≥100%</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-amber-500"></div>
            <span className="text-gray-500">60-99%</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-red-500"></div>
            <span className="text-gray-500">&lt;60%</span>
          </div>
          <span className="text-gray-600 mx-2">|</span>
          <span className="text-gray-500">Hover for details</span>
        </div>
      </div>
    </div>
  );
}

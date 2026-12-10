export function SkillGapChart({ items = [] }) {
  if (!items.length) {
    return (
      <div style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
        No skill requirements available for this target role yet.
      </div>
    );
  }

  return (
    <div className="gap-chart">
      <div className="gap-chart-legend">
        <span>
          <span className="legend-dot" style={{ background: '#dc2626' }} /> Biggest Gap
        </span>
        <span>
          <span className="legend-dot" style={{ background: '#d97706' }} /> Below Requirement
        </span>
        <span>
          <span className="legend-dot" style={{ background: '#059669' }} /> Requirement Met
        </span>
        <span>
          <span className="legend-marker" /> Required Score Marker
        </span>
      </div>

      {items.map((item) => {
        const barColor =
          item.gap <= 0 ? '#059669' : item.isBiggestGap ? '#dc2626' : '#d97706';
        return (
          <div key={item.skillId} className="gap-row">
            <div className="gap-row-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <strong>{item.skillName}</strong>
                {item.isBiggestGap && (
                  <span className="badge badge-danger">Gap -{item.gap}</span>
                )}
                {!item.isBiggestGap && item.gap > 0 && (
                  <span className="badge badge-warning">Gap -{item.gap}</span>
                )}
                {item.gap <= 0 && (
                  <span className="badge badge-success">Met (+{Math.abs(item.gap)})</span>
                )}
              </div>
              <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Score: <strong>{item.studentScore}</strong> / Target:{' '}
                <strong>{item.requiredScore}</strong>
              </span>
            </div>

            <div className="gap-bar-track">
              <div
                className="gap-bar-fill"
                style={{
                  width: `${Math.max(2, Math.min(100, item.studentScore))}%`,
                  background: barColor
                }}
              />
              <div
                className="gap-marker-line"
                style={{ left: `${Math.min(100, Math.max(0, item.requiredScore))}%` }}
                title={`Required: ${item.requiredScore}%`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ProgressGraphChart({ points = [] }) {
  if (!points.length) {
    return (
      <div style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
        Take your first chapter or aptitude test to plot your score % over time.
      </div>
    );
  }

  const width = 640;
  const height = 220;
  const padLeft = 42;
  const padRight = 22;
  const padTop = 18;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const coords = points.map((pt, idx) => {
    const x =
      points.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (points.length - 1)) * plotW;
    const y = padTop + ((100 - Math.max(0, Math.min(100, pt.scorePercentage))) / 100) * plotH;
    return { ...pt, x, y, idx };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const passY = padTop + ((100 - 70) / 100) * plotH;

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', maxWidth: '720px', height: 'auto', display: 'block' }}
        role="img"
        aria-label="Score percentage over time graph"
      >
        {[0, 25, 50, 70, 100].map((tick) => {
          const y = padTop + ((100 - tick) / 100) * plotH;
          const isPass = tick === 70;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke={isPass ? '#059669' : '#e2e8f0'}
                strokeDasharray={isPass ? '5 4' : undefined}
                strokeWidth={isPass ? 1.5 : 1}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill={isPass ? '#059669' : '#64748b'}
                fontWeight={isPass ? '700' : '400'}
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {coords.length > 1 && (
          <polyline
            fill="none"
            stroke="#2563eb"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={polylinePoints}
          />
        )}

        {coords.map((c) => (
          <g key={c.attemptId}>
            <circle
              cx={c.x}
              cy={c.y}
              r={5}
              fill={c.passed ? '#059669' : '#dc2626'}
              stroke="#ffffff"
              strokeWidth="2"
            >
              <title>{`${c.topic}: ${c.scorePercentage}% (${new Date(c.date).toLocaleDateString()})`}</title>
            </circle>
            <text
              x={c.x}
              y={c.y - 10}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#0f172a"
            >
              {c.scorePercentage}%
            </text>
            <text
              x={c.x}
              y={height - 10}
              textAnchor="middle"
              fontSize="10"
              fill="#64748b"
            >
              #{c.idx + 1}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

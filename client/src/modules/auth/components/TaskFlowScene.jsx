import styles from './TaskFlowScene.module.css';

const LANES = [0, 1, 2];
const LANE_STEP = 160; // ต้องตรงกับระยะใน TaskFlowScene.module.css
// ความยาวเส้นในการ์ดแต่ละแถว ให้ดูเป็นงานคนละชิ้น
const ROWS = [
  [62, 40],
  [48, 58],
  [66, 30],
];

function LaneIcon({ lane }) {
  return (
    <g className={styles.laneIcon} transform={`translate(${lane * LANE_STEP + 72} 34)`}>
      <circle r="13" className={lane === 1 ? styles.track : undefined} />
      {lane === 0 && <path d="M0 -7V0L5 3" />}
      {lane === 1 && <path d="M0 -13A13 13 0 0 1 13 0" className={styles.spinner} />}
      {lane === 2 && <path d="M-6 0L-1.5 4.5L6 -4" />}
    </g>
  );
}

function Card({ row, lane, lines }) {
  return (
    <g transform={`translate(12 ${70 + row * 84})`}>
      <g className={styles.card} style={{ '--lane': lane, '--row': row }}>
        <rect width="120" height="68" rx="10" className={styles.paper} />
        <rect x="14" y="16" width={lines[0]} height="7" rx="3.5" className={styles.line} />
        <rect x="14" y="30" width={lines[1]} height="7" rx="3.5" className={styles.lineSoft} />
        <circle cx="22" cy="52" r="6" className={styles.person} />
        <g transform="translate(98 48)">
          <circle r="9" className={styles.pending} />
          <g className={styles.done} style={{ opacity: lane === 2 ? 1 : 0 }}>
            <circle r="10" />
            <path d="M-4.5 0L-1 3.5L4.5 -3" />
          </g>
        </g>
      </g>
    </g>
  );
}

// ภาพประกอบ: การ์ดงานเลื่อนจาก รอทำ -> กำลังทำ -> เสร็จ วนต่อเนื่อง
export function TaskFlowScene({ className }) {
  return (
    <svg viewBox="0 0 464 330" className={className} aria-hidden="true">
      {LANES.map((lane) => (
        <g key={lane}>
          <rect x={lane * LANE_STEP} width="144" height="330" rx="16" className={styles.lane} />
          <LaneIcon lane={lane} />
        </g>
      ))}
      {ROWS.map((lines, row) =>
        LANES.map((lane) => <Card key={`${row}-${lane}`} row={row} lane={lane} lines={lines} />),
      )}
    </svg>
  );
}

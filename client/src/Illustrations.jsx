// The three shades on each carton keep its faces distinct at small sizes.
function Carton({ x, y, scale = 1 }) {
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + scale + ")"}>
      <path fill="var(--shade)" d="M0 10 22 20v24L0 33Z" />
      <path fill="var(--mid)" d="m22 20 22-10v23L22 44Z" />
      <path fill="var(--light)" d="M0 10 22 0l22 10-22 10Z" />
      <path fill="#fff" fillOpacity=".8" d="m9 6 22 10v8l5-2v-8L14 4Z" />
      <path d="m5 28 7 3m-7 0 4 2" />
    </g>
  );
}

export function SummaryArt({ index }) {
  return (
    <svg
      aria-hidden="true"
      className="summary-art"
      viewBox="0 0 112 84"
      fill="none"
      stroke="var(--ink)"
      strokeWidth="1.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <ellipse
        cx="58"
        cy="70"
        rx="42"
        ry="6"
        fill="var(--mid)"
        stroke="none"
        opacity=".6"
      />
      {index === 0 && (
        <>
          <Carton x={40} y={15} scale={1.14} />
          <Carton x={18} y={34} scale={0.86} />
          <Carton x={56} y={41} scale={0.78} />
        </>
      )}
      {index === 1 && (
        <>
          <Carton x={23} y={11} scale={1.38} />
          <circle cx="80" cy="55" r="16" fill="var(--ink)" />
          <path d="m73 55 5 5 10-11" stroke="white" strokeWidth="3.5" />
        </>
      )}
      {index === 2 && (
        <>
          <Carton x={20} y={14} scale={1.3} />
          <path
            fill="var(--mid)"
            d="M58 64 76 33q3-5 6 0l17 31q2 5-4 5H62q-6 0-4-5Z"
          />
          <path strokeWidth="3.5" d="M79 44v10m0 7v.5" />
        </>
      )}
      {index === 3 && (
        <>
          <path d="M24 34 35 16l22-6 23 8 8 16-32 15Z" fill="var(--light)" />
          <path d="m24 34 32-14 32 14-32 15Z" fill="var(--ink)" />
          <path d="m24 34 32 15v24L24 58Z" fill="var(--shade)" />
          <path d="M56 49 88 34v24L56 73Z" fill="var(--mid)" />
          <path
            d="M24 34 12 46l31 15 13-12 13 12 31-15-12-12-32 15Z"
            fill="var(--light)"
          />
          <path d="M56 10V1m-9 12-5-7m23 7 6-7" strokeWidth="2" />
        </>
      )}
      <path d="M13 19h8m-4-4v8m76-7h6m-3-3v6m-87 39h4m-2-2v4" />
    </svg>
  );
}

const art = {
  Coffee: (
    <>
      <path fill="#875338" d="M13 5h22l-1 6 4 29-4 3H11l3-32Z" />
      <path fill="#b57a4a" d="M13 5h19v7l2 31H10l3-31Z" />
      <path stroke="#583422" d="M14 9h16m-17 30h18" />
      <rect x="15" y="16" width="14" height="17" rx="1" fill="#fff0c7" />
      <ellipse
        cx="22"
        cy="24"
        rx="4"
        ry="5.5"
        transform="rotate(35 22 24)"
        fill="#54311e"
      />
      <path stroke="#fff0c7" d="M25 19q-5 3-3 5t-3 5" />
    </>
  ),
  Dairy: (
    <>
      <path fill="#5288be" d="M13 13 17 7h14l5 7v27l-7 2H13Z" />
      <path fill="#e9f7ff" d="M13 14 17 7h14l-3 7v29H13Z" />
      <path
        fill="#79b6e2"
        d="M16 4h15v4H16zm-3 10h15v3H13zm0 19q4-4 8 0t7-1v11H13Z"
      />
      <path fill="#3478ae" d="M21 19q-8 11 0 11t0-11" />
      <path stroke="white" d="m30 18 4-1m-4 4 4-1m-4 4 4-1" />
    </>
  ),
  Tea: (
    <>
      <path d="M11 12h26v27c0 6-26 6-26 0Z" fill="#6d8943" />
      <path d="M11 13h20v29q-18 2-20-3Z" fill="#a6b958" />
      <ellipse cx="24" cy="12" rx="13" ry="4" fill="#53653a" />
      <ellipse cx="24" cy="10" rx="13" ry="4" fill="#7c9946" />
      <rect x="15" y="20" width="15" height="16" rx="3" fill="#fff6cd" />
      <path fill="#51713f" d="M19 32q-3-9 8-9 0 10-8 9" />
    </>
  ),
  Syrups: (
    <>
      <path fill="#9b4621" d="M20 8h8v9q6 4 6 8v15q0 5-20 1V24q0-4 6-7Z" />
      <rect x="19" y="3" width="10" height="6" rx="2" fill="#54372c" />
      <path stroke="#eda141" strokeWidth="3" d="M22 11v7l-5 6v15" />
      <rect fill="#ffdfa5" x="15" y="24" width="18" height="13" rx="2" />
      <path stroke="#af682d" strokeWidth="2" d="M19 29h11m-9 4h7" />
    </>
  ),
  Packaging: (
    <>
      <path fill="#c9925e" d="M10 11h28l-4 31q-9 3-20 0Z" />
      <path fill="#fffefa" d="M10 11h28l-1 8H11zm3 23h22l-1 8q-9 3-20 0Z" />
      <path fill="#49423c" d="M9 13V9l3-1 1-4h22l1 4 3 1v4Z" />
      <circle cx="24" cy="26" r="5" fill="#82583a" />
    </>
  ),
  Other: <path fill="#9883bd" d="M5 14 24 5l19 9v21l-19 9-19-9Z" />,
};

export function ItemArt({ category }) {
  return (
    <svg
      aria-hidden="true"
      className={"item-art " + category}
      viewBox="0 0 48 48"
    >
      <ellipse cx="24" cy="43" rx="15" ry="2" opacity=".1" />
      {art[category]}
    </svg>
  );
}

import React, { useMemo, useState } from "react";


const SERIES = [

  { key: "brand", name: "Brand", color: "#7a9a01" },

  { key: "peerA", name: "Peer A", color: "#0b4fc2" },

  { key: "peerB", name: "Peer B", color: "#6fa3e8" },

  { key: "peerC", name: "Peer C", color: "#8c8c8c" },

];

// Brand values are taken from the mockup labels; peer values are read off the chart.

const DEFAULT_LENSES = [

  { label: "Power Reliability & Outages", brand: -82, peerA: -70, peerB: -88, peerC: -78 },

  { label: "Billing & Payments", brand: -74, peerA: -79, peerB: -64, peerC: -78 },

  { label: "Customer Service & Requests", brand: -68, peerA: -62, peerB: -73, peerC: -60 },

  { label: "Smart Meters", brand: -68, peerA: -55, peerB: -73, peerC: -70 },

  { label: "Outage Communication", brand: 8, peerA: -30, peerB: -40, peerC: -35 },

  { label: "Tariffs & Charges", brand: -71, peerA: -74, peerB: -66, peerC: -73 },

  { label: "Rooftop Solar", brand: 12, peerA: 0, peerB: -11, peerC: 4 },

  { label: "Employee Voice", brand: -53, peerA: -50, peerB: -60, peerC: -45 },

  { label: "Digital Experience (App & Web)", brand: -67, peerA: -58, peerB: -70, peerC: -52 },

  { label: "Sustainability & Brand Trust", brand: 34, peerA: 10, peerB: -6, peerC: 0 },

  { label: "Safety & Scam Alerts", brand: -53, peerA: -45, peerB: -58, peerC: -50 },

  { label: "EV Charging", brand: -70, peerA: -60, peerB: -80, peerC: -72 },

];

const LEADS = [

  {

    title: "Where the Brand Leads",

    tone: "text-lime-800",

    items: [

      ["Outage Communication", "proactive alerts give it the only positive score in the peer set (+8 vs peer average −35)."],

      ["Sustainability & Brand Trust", "the group's legacy gives a clear trust advantage (+34 vs peer best +10)."],

      ["Rooftop Solar", "a positive savings narrative, ahead of all peers."],

    ],

  },

  {

    title: "Where Peers Lead",

    tone: "text-blue-700",

    items: [

      ["Power Reliability", "Peer A is perceived as more stable (−70 vs −82)."],

      ["Smart Meters", "Peer A's rollout attracts far less 'meter running fast' backlash (−55 vs −68)."],

      ["Digital Experience", "Peer C's app draws fewer complaints (−52 vs −67)."],

    ],

  },

];

// Chart geometry

const W = 1200;

const H = 560;

const M = { top: 30, right: 20, bottom: 90, left: 64 };

const Y_MIN = -100;

const Y_MAX = 40;

const TICKS = [40, 20, 0, -20, -40, -60, -80, -100];

// Split a label into up to 3 short lines for the x axis

function wrapLabel(text, max = 14) {

  const words = text.split(" ");

  const lines = [];

  let line = "";

  words.forEach((w) => {

    if ((line + " " + w).trim().length > max && line) {

      lines.push(line);

      line = w;

    } else {

      line = (line + " " + w).trim();

    }

  });

  if (line) lines.push(line);

  return lines;

}

export default function CompetitorAnalysis({

  lenses = DEFAULT_LENSES,

  title = "Brand vs. Peers: Net Sentiment by Lens",

  subtitle = "Net sentiment = % positive − % negative. Above zero = more praise than complaints. Peers masked.",


}) {

  const [hidden, setHidden] = useState({});

  const [hover, setHover] = useState(null); // { lensIdx, key }

  const visible = SERIES.filter((s) => !hidden[s.key]);

  const innerW = W - M.left - M.right;

  const innerH = H - M.top - M.bottom;

  const y = (v) => M.top + ((Y_MAX - v) / (Y_MAX - Y_MIN)) * innerH;

  const zeroY = y(0);

  const groupW = innerW / lenses.length;

  const groupPad = groupW * 0.12;

  const barW = (groupW - groupPad * 2) / Math.max(visible.length, 1);

  const hoverInfo = useMemo(() => {

    if (!hover) return null;

    const lens = lenses[hover.lensIdx];

    const s = SERIES.find((x) => x.key === hover.key);

    return { lens: lens.label, name: s.name, value: lens[hover.key], color: s.color };

  }, [hover, lenses]);

  const fmt = (v) => (v > 0 ? `+${v}` : `${v}`);

  return (
    <section className="font-sans text-slate-800">

      <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-5 sm:p-8">
        <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">{title}</h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">{subtitle}</p>

        {/* Legend (click to toggle a series) */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">

          {SERIES.map((s) => {

            const off = hidden[s.key];

            return (
              <button

                key={s.key}

                type="button"

                onClick={() => setHidden((h) => ({ ...h, [s.key]: !h[s.key] }))}

                aria-pressed={!off}

                className={`flex items-center gap-2 text-sm rounded px-1 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${off ? "opacity-40" : "opacity-100"

                  }`}
              >
                <span className="inline-block h-3 w-10 rounded-sm" style={{ backgroundColor: s.color }} />

                {s.name}
              </button>

            );

          })}
        </div>

        <div className="mt-2 h-6 text-center text-xs sm:text-sm text-slate-600" aria-live="polite">

          {hoverInfo ? (
            <>
              <span className="font-medium">{hoverInfo.lens}</span> ·{" "}
              <span style={{ color: hoverInfo.color }} className="font-semibold">

                {hoverInfo.name}: {fmt(hoverInfo.value)}
              </span>
            </>

          ) : (
            <span className="text-slate-400">Hover a bar for details · click the legend to hide a series</span>

          )}
        </div>

        <div className="mt-2 overflow-x-auto">
          <svg

            viewBox={`0 0 ${W} ${H}`}

            className="w-full min-w-[820px] h-auto"

            role="img"

            aria-label="Grouped bar chart of net sentiment for the brand and three peers across twelve lenses"
          >

            <text

              transform={`translate(16 ${M.top + innerH / 2}) rotate(-90)`}

              textAnchor="middle"

              className="fill-slate-500"

              fontSize="13"
            >

              Net sentiment (% pos − % neg)
            </text>

            {TICKS.map((t) => (
              <g key={t}>
                <line

                  x1={M.left}

                  x2={W - M.right}

                  y1={y(t)}

                  y2={y(t)}

                  stroke={t === 0 ? "#475569" : "#e2e8f0"}

                  strokeWidth={t === 0 ? 1.5 : 1}

                />
                <text x={M.left - 10} y={y(t) + 4} textAnchor="end" fontSize="12" className="fill-slate-500">

                  {t}
                </text>
              </g>

            ))}


            {lenses.map((lens, i) => {

              const gx = M.left + i * groupW + groupPad;

              return (
                <g key={lens.label}>

                  {visible.map((s, j) => {

                    const v = lens[s.key];

                    const top = v >= 0 ? y(v) : zeroY;

                    const h = Math.max(Math.abs(y(v) - zeroY), v === 0 ? 0 : 1);

                    const isBrand = s.key === "brand";

                    const dim =

                      hover && !(hover.lensIdx === i && hover.key === s.key) ? 0.75 : 1;

                    return (
                      <g key={s.key}>
                        <rect

                          x={gx + j * barW}

                          y={top}

                          width={barW - 1}

                          height={h}

                          fill={s.color}

                          opacity={dim}

                          rx="1.5"

                          tabIndex={0}

                          aria-label={`${lens.label}, ${s.name}: ${fmt(v)}`}

                          onMouseEnter={() => setHover({ lensIdx: i, key: s.key })}

                          onMouseLeave={() => setHover(null)}

                          onFocus={() => setHover({ lensIdx: i, key: s.key })}

                          onBlur={() => setHover(null)}

                          className="outline-none transition-opacity"

                        />

                        {isBrand && (
                          <text

                            x={gx + j * barW + barW / 2}

                            y={v >= 0 ? top - 6 : top + h + 14}

                            textAnchor="middle"

                            fontSize="12"

                            fontWeight="600"

                            className="fill-slate-700"
                          >

                            {fmt(v)}
                          </text>

                        )}
                      </g>

                    );

                  })}

                  {wrapLabel(lens.label).map((ln, k) => (
                    <text

                      key={k}

                      x={M.left + i * groupW + groupW / 2}

                      y={H - M.bottom + 28 + k * 15}

                      textAnchor="middle"

                      fontSize="12"

                      className="fill-slate-600"
                    >

                      {ln}
                    </text>

                  ))}
                </g>

              );

            })}

            <line x1={M.left} x2={W - M.right} y1={H - M.bottom + 8} y2={H - M.bottom + 8} stroke="#334155" strokeWidth="1.5" />
          </svg>
        </div>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">

        {LEADS.map((card) => (
          <div key={card.title} className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-5 sm:p-6">
            <h3 className={`text-lg font-semibold ${card.tone}`}>{card.title}</h3>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed list-disc pl-5 marker:text-slate-400">

              {card.items.map(([head, body]) => (
                <li key={head}>
                  <span className="font-semibold text-slate-900">{head}:</span> {body}
                </li>

              ))}
            </ul>
          </div>

        ))}
      </div>

      {/* {footer && <p className="mt-8 text-center text-xl sm:text-2xl italic text-slate-700">{footer}</p>} */}
    </section>

  );

}

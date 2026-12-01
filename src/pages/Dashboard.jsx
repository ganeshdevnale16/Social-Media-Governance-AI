import { useState } from "react";
import ProgressNav from "../components/ProgressNavigation";
import UploadData from "../components/UploadData";
import CompetitorAnalysis from "../components/CompetitorAnalysis";
import RiskThemes from "../components/RiskThemes";
import Recommendation from "../components/Recommendations";
import { DEFAULT_OVERVIEW_CARDS, DEFAULT_SUMMARY_CARDS, SummaryCard, SourceCard } from "../components/PerceptionDashboard";
const ACCENT_COLORS = ["#ef4444", "#6366f1", "#10b981", "#f59e0b", "#8b5cf6"];
const COUNT_BADGE_STYLES = [
  { bg: "#fef2f2", color: "#b91c1c", border: "#fca5a5" },
  { bg: "#f0f0ff", color: "#4f46e5", border: "#c7d2fe" },
  { bg: "#ecfdf5", color: "#047857", border: "#6ee7b7" },
  { bg: "#fffbeb", color: "#b45309", border: "#fcd34d" },
  { bg: "#f5f3ff", color: "#6d28d9", border: "#c4b5fd" },
];
// ── Severity · momentum tag colours ─────────────────────────────────────────
const SEVERITY_COLORS = {
  high: "#c1121f",      // red    → HIGH · ...
  medium: "#c4551a",    // orange → MEDIUM · ... / STRUCTURAL
  low: "#a67c00",       // amber  → LOW–MED · WATCH
  strength: "#1b5e20",  // green  → STRENGTH
};
const SEVERITY_TAGS = {
  "Power Reliability & Outages": { label: "HIGH · SUSTAINED", level: "high" },
  "Billing & Payments": { label: "HIGH · EPISODIC", level: "high" },
  "Customer Service & Requests": { label: "STRUCTURAL", level: "medium" },
  "Smart Meters": { label: "HIGH · RISING", level: "high" },
  "Outage Communication": { label: "STRENGTH", level: "strength" },
  "Tariffs & Charges": { label: "MEDIUM · EPISODIC", level: "medium" },
  "Rooftop Solar": { label: "STRENGTH", level: "strength" },
  "Employee Voice": { label: "LOW–MED · WATCH", level: "low" },
  "Digital Experience (App & Web)": { label: "MEDIUM · EPISODIC", level: "medium" },
  "Sustainability & Brand Trust": { label: "STRENGTH", level: "strength" },
  "Safety & Scam Alert": { label: "MEDIUM · NEW", level: "medium" },
  "EV Charging": { label: "LOW–MED · WATCH", level: "low" },
};
// Uses item.severity / item.severity_level from the API if present,
// otherwise falls back to the SEVERITY_TAGS map above.
const getSeverityTag = (item) => {
  const lens = item.lens?.trim();
  const fallback = SEVERITY_TAGS[lens];
  const label = item.severity ?? fallback?.label;
  if (!label) return null;
  const level = (item.severity_level ?? fallback?.level ?? "medium").toLowerCase();
  return { label, color: SEVERITY_COLORS[level] ?? SEVERITY_COLORS.medium };
};
// ── Theme type styling (positive = green + ▲, negative = red + ▼) ──────────
const THEME_STYLES = {
  positive: {
    bg: "#eef6d6",
    border: "#d6e8a4",
    color: "#4d7c0f",
    arrow: "▲",
  },
  negative: {
    bg: "#fdeaea",
    border: "#f8cccc",
    color: "#dc2626",
    arrow: "▼",
  },
};
const THEME_PCTS = {
  "Power Reliability & Outages": [38, 24, 22, 16],
  "Billing & Payments": [36, 27, 21, 16],
  "Customer Service & Requests": [34, 26, 22, 18],
  "Smart Meters": [41, 23, 20, 16],
  "Outage Communication": [34, 21, 28, 17],
  "Tariffs & Charges": [37, 29, 18, 16],
  "Rooftop Solar": [33, 17, 30, 20],
  "Employee Voice": [31, 24, 23, 22],
  "Digital Experience (App & Web)": [38, 27, 19, 16],
  "Sustainability & Brand Trust": [32, 23, 24, 21],
  "Safety & Scam Alert": [46, 26, 16, 12],
  "EV Charging": [39, 26, 20, 15],
};
// Type of each theme, in the SAME order as THEME_PCTS / item.top_themes
const THEME_TYPES = {
  "Power Reliability & Outages": ["negative", "negative", "negative", "negative"],
  "Billing & Payments": ["negative", "negative", "negative", "negative"],
  "Customer Service & Requests": ["negative", "negative", "negative", "negative"],
  "Smart Meters": ["negative", "negative", "negative", "negative"],
  "Outage Communication": ["positive", "positive", "negative", "negative"],
  "Tariffs & Charges": ["negative", "negative", "negative", "negative"],
  "Rooftop Solar": ["positive", "positive", "negative", "negative"],
  "Employee Voice": ["negative", "negative", "negative", "negative"],
  "Digital Experience (App & Web)": ["negative", "negative", "negative", "negative"],
  "Sustainability & Brand Trust": ["positive", "positive", "negative", "negative"],
  "Safety & Scam Alert": ["negative", "negative", "negative", "negative"],
  "EV Charging": ["negative", "negative", "negative", "negative"],
};
// Supports both plain strings and { text, type, pct } objects from the API
const getThemeText = (theme) =>
  typeof theme === "object" && theme !== null
    ? theme.text ?? theme.theme ?? ""
    : theme;
const getThemeType = (theme, index, lens) => {
  if (typeof theme === "object" && theme !== null && theme.type) {
    return theme.type.toLowerCase() === "positive" ? "positive" : "negative";
  }
  return THEME_TYPES[lens]?.[index] ?? "negative";
};
// Dummy lens definitions for tooltip
const LENS_DEFINITIONS = {
  "Power Reliability & Outages": "Measures the presence of potentially misleading, exaggerated, or unverified information about the brand circulating on social media.",
  // This lens evaluates claims made by users, influencers, or unofficial sources that may create confusion, misinformation, or reputational risk if left unaddressed.",
  "Billing & Payments": "Measures whether the brand acknowledges customer queries, complaints, or issues in comments and how consistently it provides responses.",
  "Smart Meters": "Evaluates whether brand replies attempt to resolve the issue (guidance, support contact, escalation) rather than giving generic responses.",
  "Employee Voice": "Assesses whether the brand provides clear, honest information in posts and replies, including disclaimers, clarifications, or corrections.",
  "Rooftop Solar": "Evaluates whether brand communication in posts and responses maintains a respectful, professional, and brand-aligned tone even in negative conversations.",
  "Safety & Scam Alert": "Identifies instances where incorrect claims, rumors, or fake information appear in comments and whether the brand actively corrects them.",
  "Tariffs & Charges": "Detects comments referencing fake websites, fake job offers, fraudulent numbers, or impersonation accounts affecting the brand.",
  "Sustainability & Brand Trust": "Evaluates how the brand handles abusive, spam, or harmful comments (ignoring, deleting, addressing, or moderating).",
  "Customer Service & Requests": "Identifies comments indicating unresolved issues, repeated complaints, or customers asking for higher-level intervention.",
  "Digital Experience (App & Web)": "Observes when comment threads show collective dissatisfaction or trust loss, indicating potential reputational risk.",
  "Outage Communication": "Assesses whether customer comments indicate a gap between brand claims in posts and the actual experience shared by users.",
  "EV Charging": "Assesses whether customer comments indicate a gap between brand claims in posts and the actual experience shared by users."
};

const LENS_TO_FILE = {
  "Power Reliability & Outages": `${import.meta.env.BASE_URL}Excels/Suspicious Claims & Information.xlsx`,
  "Billing & Payments": `${import.meta.env.BASE_URL}Excels/Billing & Payments.xlsx`,
  "Customer Service & Requests": `${import.meta.env.BASE_URL}Excels/Customer Service & Requests.xlsx`,
  "Smart Meters": `${import.meta.env.BASE_URL}Excels/Smart Meters.xlsx`,
  "Outage Communication": `${import.meta.env.BASE_URL}Excels/Outage Communication.xlsx`,
  "Tariffs & Charges": `${import.meta.env.BASE_URL}Excels/Tariffs & Charges.xlsx`,
  "Rooftop Solar": `${import.meta.env.BASE_URL}Excels/Rooftop Solar.xlsx`,
  "Employee Voice": `${import.meta.env.BASE_URL}Excels/Employee Voice.xlsx`,
  "Digital Experience (App & Web)": `${import.meta.env.BASE_URL}Excels/Digital Experience (App & Web).xlsx`,
  "Sustainability & Brand Trust": `${import.meta.env.BASE_URL}Excels/Sustainability & Brand Trust.xlsx`,
  "Safety & Scam Alert": `${import.meta.env.BASE_URL}Excels/Safety & Scam Alert.xlsx`,
};
const SENTIMENT_DATA = {
  "Power Reliability & Outages": {
    positive: 3,
    neutral: 12,
    negative: 85,
  },
  "Billing & Payments": {
    positive: 4,
    neutral: 18,
    negative: 78,
  },
  "Customer Service & Requests": {
    positive: 6,
    neutral: 20,
    negative: 74,
  },
  "Smart Meters": {
    positive: 5,
    neutral: 22,
    negative: 73,
  },
  "Outage Communication": {
    positive: 46,
    neutral: 16,
    negative: 38,
  },
  "Tariffs & Charges": {
    positive: 2,
    neutral: 25,
    negative: 73,
  },
  "Rooftop Solar": {
    positive: 48,
    neutral: 16,
    negative: 36,
  },
  "Employee Voice": {
    positive: 9,
    neutral: 29,
    negative: 62,
  },
  "Digital Experience (App & Web)": {
    positive: 6,
    neutral: 21,
    negative: 73,
  },
  "Sustainability & Brand Trust": {
    positive: 55,
    neutral: 24,
    negative: 21,
  },
  "Safety & Scam Alert": {
    positive: 7,
    neutral: 33,
    negative: 60,
  },
  "EV Charging": {
    positive: 5,
    neutral: 20,
    negative: 75,
  },
};
const SentimentBar = ({ sentiment }) => {
  if (!sentiment) return null;
  const { positive, neutral, negative } = sentiment;
  return (
    <div style={{ width: "100%" }}>
      {/* Segmented horizontal bar */}
      <div
        style={{
          display: "flex",
          width: "100%",
          height: 12,
          borderRadius: 10,
          overflow: "hidden",
          background: "#f3f4f6",
          gap: 2,
        }}
      >
        <div
          style={{
            width: `${positive}%`,
            background: "#86BC25",
          }}
        />
        <div
          style={{
            width: `${neutral}%`,
            background: "#9CA3AF",
          }}
        />
        <div
          style={{
            width: `${negative}%`,
            background: "#EF4444",
          }}
        />
      </div>
      {/* Sentiment labels */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 7,
          fontSize: 10,
          fontWeight: 600,
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ color: "#65A30D" }}>
          {positive}% pos.
        </span>
        <span style={{ color: "#6B7280" }}>
          {neutral}% neu.
        </span>
        <span style={{ color: "#EF4444" }}>
          {negative}% neg.
        </span>
      </div>
    </div>
  );
};
function PctRing({ pct, color }) {
  const r = 22;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <div style={{ position: "relative", width: 56, height: 56 }}>
      <svg
        width="56"
        height="56"
        viewBox="0 0 56 56"
        style={{ transform: "rotate(-90deg)" }}
      >
        <circle cx="28" cy="28" r={r} fill="none" stroke="#e5e7eb" strokeWidth="4" />
        <circle
          cx="28" cy="28" r={r}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 11,
        fontWeight: 600,
        color,
      }}>
        {pct.toFixed(0)}%
      </div>
    </div>
  );
}
function Divider() {
  return (
    <div style={{
      width: "0.5px",
      background: "#e5e7eb",
      margin: "0 16px",
      alignSelf: "stretch",
    }} />
  );
}
function LensCard({ item, index }) {
  const accent = ACCENT_COLORS[index % ACCENT_COLORS.length];
  const badge = COUNT_BADGE_STYLES[index % COUNT_BADGE_STYLES.length];
  const [tipVisible, setTipVisible] = useState(false);
  const normalizedLens = item.lens?.trim();
  const severityTag = getSeverityTag(item);
  const themePcts =
    THEME_PCTS[normalizedLens] ??
    item.top_themes.map(() => null);
  const definition =
    LENS_DEFINITIONS[item.lens] ??
    `Analyzes responses through the "${item.lens}" perspective to surface patterns and insights.`;
  const downloadExcel = () => {
    const normalizedLens = item.lens?.trim();
    const filePath = LENS_TO_FILE[normalizedLens];
    if (!filePath) return;
    const actualFileName = filePath.split("/").pop();
    const link = document.createElement("a");
    link.href = filePath;
    link.download = actualFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  return (
    <div style={{
      background: "#ffffff",
      border: "0.5px solid #e5e7eb",
      borderRadius: 16,
      padding: "20px 24px",
      display: "flex",
      alignItems: "center",
      marginBottom: 12,
      position: "relative",
      overflow: "visible",          // must be visible for tooltip to show
    }}>
      {/* Left accent bar */}
      <div style={{
        position: "absolute",
        left: 0, top: 0, bottom: 0,
        width: 3,
        background: `linear-gradient(180deg, ${accent}, ${accent}99)`,
        borderRadius: "3px 0 0 3px",
      }} />
      {/* ── Lens Name + Severity tag + Sentiment chart ────────────────── */}
      <div
        style={{
          minWidth: 240,
          maxWidth: 240,
          paddingLeft: 12,
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 12,
        }}
        onMouseEnter={() => setTipVisible(true)}
        onMouseLeave={() => setTipVisible(false)}
      >
        <span style={{
          fontSize: 14,
          fontWeight: 600,
          color: "#111827",
          lineHeight: 1.4,
          borderBottom: `1.5px dashed ${accent}`,
          paddingBottom: 1,
          alignSelf: "flex-start",
        }}>
          {item.lens}
        </span>
        {/* Severity · momentum tag (below lens name) */}
        {severityTag && (
          <span
            style={{
              alignSelf: "flex-start",
              background: severityTag.color,
              color: "#ffffff",
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              padding: "3px 8px",
              borderRadius: 4,
              whiteSpace: "nowrap",
              lineHeight: 1.3,
            }}
          >
            {severityTag.label}
          </span>
        )}
        {/* Sentiment title + chart (below severity tag) */}
        <div style={{ width: "100%" }}>
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#6b7280",
              marginBottom: 6,
            }}
          >
            Sentiment
          </div>
          <SentimentBar sentiment={item.sentiment} />
        </div>
        {/* <div className="mt-5">
<button
           onClick={downloadExcel}
           style={{
             padding: "6px 12px",
             fontSize: 12,
             fontWeight: 600,
             color: "#ffffff",
             background: accent,
             border: "none",
             borderRadius: 8,
             cursor: "pointer",
           }}
>
           Download
</button>
</div> */}
        {/* Tooltip bubble */}
        {/* {tipVisible && (
<div style={{
           position: "absolute",
           top: "calc(100% + 10px)",
           left: 0,
           zIndex: 999,
           background: "#1f2937",
           color: "#f9fafb",
           fontSize: 12,
           lineHeight: 1.6,
           padding: "10px 14px",
           borderRadius: 10,
           width: 240,
           boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
           pointerEvents: "none",
         }}>
<div style={{
             position: "absolute",
             top: -5,
             left: 16,
             width: 10,
             height: 10,
             background: "#1f2937",
             transform: "rotate(45deg)",
             borderRadius: 2,
           }} />
<span style={{ fontWeight: 600, color: accent, display: "block", marginBottom: 4 }}>
             {item.lens}
</span>
           {definition}
</div>
       )} */}
      </div>
      {/* Arrow icon */}
      <div style={{ padding: "0 8px", flexShrink: 0 }}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ color: "#9ca3af" }}>
          <path
            d="M4 10h12M12 6l4 4-4 4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <Divider />
      {/* ── Count ─────────────────────────────────────────────────────── */}
      <div style={{ minWidth: 80, maxWidth: 80, display: "flex", justifyContent: "center" }}>
        <span style={{
          background: badge.bg,
          color: badge.color,
          border: `0.5px solid ${badge.border}`,
          fontFamily: "monospace",
          fontSize: 18,
          fontWeight: 500,
          padding: "6px 14px",
          borderRadius: 10,
          whiteSpace: "nowrap",
        }}>
          {item.count}
        </span>
      </div>
      <Divider />
      {/* ── Top Themes — green ▲ for positive, red ▼ for negative ────── */}
      <div style={{ minWidth: 260, maxWidth: 260, display: "flex", flexDirection: "column", gap: 6 }}>
        {item.top_themes?.map((theme, i) => {
          const type = getThemeType(theme, i, normalizedLens);
          const style = THEME_STYLES[type];
          const text = getThemeText(theme);
          const pct =
            themePcts[i] ??
            (typeof theme === "object" && theme !== null ? theme.pct : null);
          return (
            <div
              key={i}
              style={{
                width: "100%",
                height: 48,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 12px",
                borderRadius: 10,
                background: style.bg,
                border: `0.5px solid ${style.border}`,
                gap: 8,
              }}
            >
              {/* Arrow */}
              <span
                style={{
                  flexShrink: 0,
                  fontSize: 10,
                  color: style.color,
                  lineHeight: 1,
                }}
              >
                {style.arrow}
              </span>
              {/* Theme text */}
              <span
                style={{
                  flex: 1,
                  fontSize: 12,
                  fontWeight: 500,
                  color: "#1f2937",
                  lineHeight: 1.4,
                  display: "-webkit-box",
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {text}
              </span>
              {/* Percentage */}
              {pct != null && (
                <span
                  style={{
                    flexShrink: 0,
                    fontSize: 11,
                    fontWeight: 700,
                    color: style.color,
                    whiteSpace: "nowrap",
                  }}
                >
                  {pct}%
                </span>
              )}
            </div>
          );
        })}
      </div>
      <Divider />
      {/* ── Key Insights ──────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
        {item.key_insights?.map((insight, i) => (
          <div key={i} style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 8,
            fontSize: 13,
            color: "#4b5563",
            lineHeight: 1.55,
          }}>
            <span style={{
              width: 5,
              height: 5,
              borderRadius: "50%",
              background: accent,
              flexShrink: 0,
              marginTop: 6,
            }} />
            {insight}
          </div>
        ))}
      </div>
      <Divider />
      {/* ── Percentage Ring ───────────────────────────────────────────── */}
      <div style={{ minWidth: 80, display: "flex", justifyContent: "center" }}>
        <PctRing pct={item.percentage} color={accent} />
      </div>
      {/* ── Download Excel Button ─────────────────────────────────────── */}
    </div>
  );
}

function ReportView({ result }) {
  const [activeTab, setActiveTab] = useState("dashboard");
  // const totalCount = result?.reduce((sum, r) => sum + r.count, 0) ?? 0;
  const totalCount ="2,231"
  
  const orderedResult = (() => {
    if (!result) return result;
    const arr = [...result];
    const idx = arr.findIndex((r) => r.lens?.trim() === "Rooftop Solar");
    if (idx > -1 && idx !== 1) {
      const [rooftop] = arr.splice(idx, 1);
      arr.splice(1, 0, rooftop);
    }
    return arr;
  })();
  const competitorData = [
    {
      lens: "Power Reliability & Outages",
      ourBrand: 28.40,
      competitor: 24,
    },
    {
      lens: "Billing & Payments",
      ourBrand: 25.20,
      competitor: 22,
    },
    {
      lens: "Customer Service & Requests",
      ourBrand: 21.90,
      competitor: 22,
    },
    {
      lens: "Smart Meters",
      ourBrand: 18.30,
      competitor: 26,
    },
    {
      lens: "Outage Communication",
      ourBrand: 16.30,
      competitor: 8,
    },
    {
      lens: "Tariffs & Charges",
      ourBrand: 6,
      competitor: 16,
    },
    {
      lens: "Rooftop Solar",
      ourBrand: 3.80,
      competitor: 6,
    },
    {
      lens: "Employee Voice",
      ourBrand: 22.50,
      competitor: 19,
    },
    {
      lens: "Digital Experience (App & Web)",
      ourBrand: 17.40,
      competitor: 24,
    },
    {
      lens: "Sustainability & Brand Trust",
      ourBrand: 13.80,
      competitor: 11,
    },
    {
      lens: "Safety & Scam Alerts",
      ourBrand: 9.60,
      competitor: 14,
    },
    {
      lens: "EV Charging",
      ourBrand: 9.60,
      competitor: 14,
    }
  ];
  const strengths = [
    {
      lens: "Billing & Payments",
      insight:
        "The brand demonstrates stronger engagement by consistently acknowledging customer queries and complaints compared to competitors.",
    },
    {
      lens: "Outage Communication",
      insight:
        "Customer feedback indicates relatively fewer gaps between brand messaging and actual product/service experience.",
    },
  ];
  const competitorStrengths = [
    {
      lens: "Smart Meters",
      insight:
        "Competitors appear to provide more solution-oriented responses, offering clearer guidance or faster support pathways.",
    },
    {
      lens: "Tariffs & Charges",
      insight:
        "Competitors show slightly stronger visibility and takedown response around fraud, impersonation and fake job related concerns."
    },
  ];
  return (
    <div>
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        marginBottom: 20,
        flexWrap: "wrap"
      }}>
        <h2 style={{
          fontSize: 22,
          fontWeight: 600,
          color: "#111827",
          margin: 0,
          whiteSpace: "nowrap"
        }}>
          Final Report
        </h2>
        <span style={{
          fontSize: 14,
          color: "#86bc25",
          background: "#f3f4f6",
          fontWeight: 600,
          padding: "5px 10px",
          borderRadius: 20,
          border: "0.5px solid #e5e7eb",
          whiteSpace: "nowrap"
        }}>
          {result?.length} lenses | {totalCount.toLocaleString()} actionable mentions | 1 Sep - 29 Nov 2026
        </span>
      </div>
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 24,
        marginBottom: 20,
        flexWrap: "wrap"
      }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 12
        }}>
          <h3 style={{
            fontSize: 18,
            fontWeight: 600,
            color: "#111827",
            margin: 0
          }}>
            Single Summary
          </h3>
          <span style={{
            fontSize: 14,
            fontWeight: 500,
            color: "#86bc25",
            border: "1px solid #e5e7eb",
            borderRadius: 20,
            padding: "4px 10px",
            whiteSpace: "nowrap"
          }}>
            5 Sources
          </span>
        </div>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 16
        }}>
          <span style={{
            fontSize: 13,
            fontWeight: 600,
            color: "#374151",
            whiteSpace: "nowrap"
          }}>
            Overall Sentiment
          </span>
          <div style={{ width: 200 }}>
            <div style={{
              display: "flex",
              width: "100%",
              height: 7,
              overflow: "hidden",
              borderRadius: 10
            }}>
              <div style={{
                width: "13%",
                background: "#86bc25",
                borderRadius: "10px 0 0 10px"
              }} />
              <div style={{
                width: "20%",
                background: "#e7e0e0"
              }} />
              <div style={{
                width: "67%",
                background: "#ef4444",
                borderRadius: "0 10px 10px 0"
              }} />
            </div>
            {/* Labels */}
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 6,
              fontSize: 11,
              fontWeight: 600
            }}>
              <span style={{ color: "#858585" }}>13% pos.</span>
              <span style={{ color: "#858585" }}>20% neu.</span>
              <span style={{ color: "#858585" }}>67% neg.</span>
            </div>
          </div>
        </div>
      </div>
      {/* ── Source Breakdown Cards Section (progress bar style) ── */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          {DEFAULT_SUMMARY_CARDS.map((card, i) => (
            <SourceCard key={i} {...card} />
          ))}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          gap: 32,
          marginBottom: 24,
          borderBottom: "1px solid #e5e7eb",
        }}
      >
        {[
          { id: "dashboard", label: "Signal Dashboard" },
          { id: "risk", label: "Risk Themes" },
          { id: "competitor", label: "Competitor Analysis" },
          { id: "recommendation", label: "Recommendation" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              position: "relative",
              padding: "12px 4px",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              color: activeTab === tab.id ? "#111827" : "#6b7280",
              fontWeight: activeTab === tab.id ? 600 : 500,
              fontSize: 14,
              whiteSpace: "nowrap",
            }}
          >
            {tab.label}
            {activeTab === tab.id && (
              <div
                style={{
                  position: "absolute",
                  bottom: -1,
                  left: 0,
                  right: 0,
                  height: 5,
                  background: "#86BC25",
                  borderRadius: "999px",
                }}
              />
            )}
          </button>
        ))}
      </div>
      {activeTab === "dashboard" ? (
        <>
          {/* Dashboard Column Headers */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "0 0px 10px 10px",
            }}
          >
            {[
              { label: "Lens", width: 300 },
              { label: "", width: 20 },
              { label: "Count", width: 112 },
              {
                label: (
                  <>
                    Top Themes{" "}
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        textTransform: "none",
                        letterSpacing: 0,
                      }}
                    >
                      (
                      <span style={{ color: "#4d7c0f" }}>▲ positive</span>{" "}
                      <span style={{ color: "#dc2626" }}>▼ negative</span>
                      )
                    </span>
                  </>
                ),
                width: 292,
              },
              { label: "Key Insights", flex: true },
              { label: "Share", width: 112 },
            ].map(({ label, width, flex: isFlex }, i) => (
              <div
                key={i}
                style={{
                  ...(isFlex
                    ? { flex: 1 }
                    : { minWidth: width, maxWidth: width }),
                  fontSize: 14,
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#000",
                }}
              >
                {label}
              </div>
            ))}
          </div>

          {orderedResult?.map((item, i) => (
            <LensCard
              key={item.lens ?? i}
              item={{
                ...item,
                sentiment: SENTIMENT_DATA[item.lens?.trim()] || {
                  positive: 0,
                  neutral: 0,
                  negative: 0,
                },
              }}
              index={i}
            />
          ))}
        </>
      ) : activeTab === "risk" ? (
        <RiskThemes />
      ) : activeTab === "competitor" ? (
        <CompetitorAnalysis
          data={competitorData}
          strengths={strengths}
          competitorStrengths={competitorStrengths}
        />
      ) : activeTab === "recommendation" ? (
        <Recommendation />
      ) : null}
    </div>
  );
}
function ReportPage() {
  const [step, setStep] = useState(-1);
  const [result, setResult] = useState(null);
  const [bridgeLabels, setBridgeLabels] = useState([
    "19,671 SIGNALS",
    "2,231 Actionable Mentions",
    "12 Brand Perception Lenses",
    "Insights",
  ]);
  const updateBridgeLabel = (gapIndex, text) => {
    setBridgeLabels(prev => {
      const next = [...prev];
      next[gapIndex] = text;
      return next;
    });
  };
  const renderContent = () => {
    if (step < 5) {
      return (
        <UploadData
          step={step}
          setStep={setStep}
          setResult={setResult}
          updateBridgeLabel={updateBridgeLabel}
        />
      );
    }
    return <ReportView result={result} />;
  };
  return (
    <div className="h-full">
      <div className="px-8">
        <ProgressNav step={step} bridgeLabels={bridgeLabels} />
        <div className="max-w-9xl mx-auto py-7">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
export default ReportPage;
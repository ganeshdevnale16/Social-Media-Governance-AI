import React from "react";
const amplify = [
    {
        title: "Turn near-zero solar bill screenshots into a customer-stories campaign",
        signal:
            "Signal: Bill savings are the top Rooftop Solar theme (33%), and 48% of mentions are positive",
        owner: "Marketing",
        priority: "High",
    },
    {
        title:
            "Promote outage alerts with a 'Know before it goes dark' push for WhatsApp opt-ins",
        signal:
            "Signal: Proactive alerts are the top Outage Communication theme (34%), the brand's lead over peers",
        owner: "Comms",
        priority: "High",
    },
    {
        title:
            "Lead brand content with group trust and community impact, avoiding outage weeks",
        signal:
            "Signal: Brand Trust is 55% positive; scepticism rises when green posts go out during outages",
        owner: "Brand / Comms",
        priority: "Medium",
    },
];
const fix = [
    {
        title: "Launch smart meter myth-busting videos plus an in-app daily usage nudge",
        signal:
            "Signal: 'Meter running fast' is 41% of Smart Meter mentions, and mentions doubled in the last four weeks",
        owner: "Comms + CX",
        priority: "High",
    },
    {
        title: "Share an estimated restoration time in every unplanned-outage reply",
        signal:
            "Signal: 'No restoration time' is 28% of Outage Communication mentions and flips sentiment fast",
        owner: "CX / Operations",
        priority: "High",
    },
    {
        title:
            "Fast-track 'payment not reflected' cases within 24h to stop disconnection escalations",
        signal:
            "Signal: 21% of billing complaints; these are the fastest-escalating threads on X",
        owner: "CX",
        priority: "High",
    },
    {
        title: "Pin official helpline numbers and reply to scam-check queries within 1 hour",
        signal:
            "Signal: New fake disconnection SMS wave since late October; median reply time is about 9 hours",
        owner: "Comms / Security",
        priority: "High",
    },
];
const weeklyMentions = [10, 11, 12, 12, 13, 12, 14, 15, 17, 21, 25, 29, 35];
const weekLabels = {
    0: "1 Sep",
    2: "15 Sep",
    4: "29 Sep",
    6: "13 Oct",
    8: "27 Oct",
    10: "10 Nov",
    12: "24 Nov",
};
const watchList = [
    {
        when: "Dec 2026",
        topic: "Smart meter rollout to new areas:",
        text: "So far, 'fast meter' posts have risen within about 2 weeks of installation starting in each new area. Explainers should go out before installation, not after.",
    },
    {
        when: "Mid-Dec – Jan",
        topic: "Winter fog and evening peak demand:",
        text: "Fog-related tripping and evening peaks typically lift outage complaints in North India. Gaps in restoration time will show up first in Outage Communication.",
    },
    {
        when: "Dec – Jan",
        topic: "Annual tariff filings and public hearings:",
        text: "Expect Tariffs & Charges spikes around hearing dates and the media coverage that follows.",
    },
    {
        when: "Early Jan",
        topic: "Year-end bill runs:",
        text: "Billing complaints peak in the week after each bill run. The 24-hour 'payment not reflected' fast-track should be live before then.",
    },
    {
        when: "Ongoing",
        topic: "Scam SMS wave:",
        text: "The late-October disconnection-SMS wave is still growing. Expect it to be reused around bill due dates.",
    },
    {
        when: "Late Dec",
        topic: "Holiday highway travel:",
        text: "Higher EV charger use. Posts about offline chargers spread fast in EV owner groups.",
    },
];
const monitoring = [
    {
        title: "Real-time alerts",
        text: "Brand × Smart Meter, Outage and Scam topics. Alert when a lens's weekly negative share passes 80% or a single post passes 1,000 shares, with a separate alert for posts that tag regulators or the grievance forum.",
    },
    {
        title: "Peer benchmark",
        text: "A weekly net-sentiment view against Peer Utilities A, B and C, so leadership can see whether the smart-meter and reliability gaps to Peer A are closing.",
    },
    {
        title: "Social & employee listening",
        text: "Track engagement, not just volume, by platform. Flag when journalists, influencers or employees join a topic, which marks the shift from customer complaints to a public story.",
    },
];
function MentionsChart() {
    const left = 40;
    const top = 20;
    const plotW = 470;
    const plotH = 240;
    const max = 40;
    const slot = plotW / weeklyMentions.length;
    const barW = 24;
    const lastFour = weeklyMentions.length - 4;
    const yFor = (v) => top + plotH - (v / max) * plotH;
    const xFor = (i) => left + slot * i + (slot - barW) / 2;
    const videoIdx = lastFour; 
    return (
        <svg
            viewBox="0 0 520 300"
            className="h-auto w-full"
            role="img"
            aria-label="Smart Meters mentions per week, rising from about 10 in early September to 35 in the week of 24 November"
        >
            {[0, 5, 10, 15, 20, 25, 30, 35, 40].map((t) => (
                <g key={t}>
                    <line
                        x1={left}
                        x2={left + plotW}
                        y1={yFor(t)}
                        y2={yFor(t)}
                        className={t === 0 ? "stroke-gray-700" : "stroke-gray-100"}
                    />
                    <text
                        x={left - 8}
                        y={yFor(t) + 3}
                        textAnchor="end"
                        className="fill-gray-400 text-[9px]"
                    >
                        {t}
                    </text>
                </g>
            ))}
            {weeklyMentions.map((v, i) => {
                const recent = i >= lastFour;
                return (
                    <g key={i}>
                        <rect
                            x={xFor(i)}
                            y={yFor(v)}
                            width={barW}
                            height={yFor(0) - yFor(v)}
                            className={recent ? "fill-blue-700" : "fill-blue-200"}
                        />
                        {recent && (
                            <text
                                x={xFor(i) + barW / 2}
                                y={yFor(v) - 5}
                                textAnchor="middle"
                                className="fill-blue-900 text-[10px] font-semibold"
                            >
                                {v}
                            </text>
                        )}
                        {weekLabels[i] && (
                            <text
                                x={xFor(i) + barW / 2}
                                y={yFor(0) + 16}
                                textAnchor="middle"
                                className="fill-gray-500 text-[9px]"
                            >
                                {weekLabels[i]}
                            </text>
                        )}
                    </g>
                );
            })}
            <text
                x={230}
                y={72}
                textAnchor="middle"
                className="fill-gray-500 text-[9px]"
            >
                Video posted 3 Nov
            </text>
            <line
                x1={262}
                y1={78}
                x2={xFor(videoIdx) + 4}
                y2={yFor(weeklyMentions[videoIdx]) - 4}
                className="stroke-gray-400"
            />
        </svg>
    );
}
function WatchSection() {
    return (
        <section className="mt-8 rounded-lg bg-gray-50 p-5 sm:p-6">
            <h2 className="text-xl font-bold text-gray-900">
                The next 60 days: what to watch{" "}
                <span className="ml-1 text-xs font-normal text-gray-500">
                    Dec 2026 – Jan 2027
                </span>
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-6 rounded-md bg-white p-5 shadow-sm ring-1 ring-black/5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
                <figure>
                    <figcaption className="mb-2 text-xs text-gray-500">
                        Smart Meters: mentions per week
                    </figcaption>
                    <MentionsChart />
                    <p className="mt-2 text-xs text-gray-500">
                        Mentions doubled in the final four weeks (17 → 35 a week). The jump
                        follows a widely shared 'meter doubles your bill' video posted on 3
                        Nov.
                    </p>
                </figure>
                <ul className="space-y-3">
                    {watchList.map((w) => (
                        <li
                            key={w.topic}
                            className="flex gap-2 text-sm leading-relaxed text-gray-600"
                        >
                            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gray-500" />
                            <span>
                                <strong className="font-semibold text-gray-900">
                                    {w.when} · {w.topic}
                                </strong>{" "}
                                {w.text}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
            <h3 className="mb-3 mt-6 text-base font-bold text-gray-900">
                Recommended monitoring set-up
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {monitoring.map((m) => (
                    <article
                        key={m.title}
                        className="overflow-hidden rounded-md bg-white shadow-sm ring-1 ring-black/5"
                    >
                        <div className="bg-teal-700 px-4 py-2 text-sm font-bold text-white">
                            {m.title}
                        </div>
                        <p className="px-4 py-3 text-sm leading-relaxed text-gray-600">
                            {m.text}
                        </p>
                    </article>
                ))}
            </div>
        </section>
    );
}
const PRIORITY_STYLES = {
    amplify: {
        High: "bg-lime-700 text-white",
        Medium: "bg-lime-700 text-white",
        Low: "bg-lime-600 text-white",
    },
    fix: {
        High: "bg-red-700 text-white",
        Medium: "bg-orange-600 text-white",
        Low: "bg-amber-600 text-white",
    },
};
function ActionCard({ title, signal, owner, priority, variant }) {
    return (
        <article className="rounded-md bg-white/80 px-5 py-4 shadow-sm ring-1 ring-black/5">
            <h4 className="text-[15px] font-bold leading-snug text-gray-900">
                {title}
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-500">{signal}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                    {owner}
                </span>
                <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${PRIORITY_STYLES[variant][priority]}`}
                >
                    {priority}
                </span>
            </div>
        </article>
    );
}
function Column({ heading, sub, items, variant, headingColor, bg }) {
    return (
        <div className={`rounded-lg p-5 ${bg}`}>
            <h3 className={`text-sm font-bold uppercase tracking-widest ${headingColor}`}>
                {heading}
            </h3>
            <p className="mb-4 mt-1 text-xs text-gray-500">{sub}</p>
            <div className="space-y-3">
                {items.map((item) => (
                    <ActionCard key={item.title} variant={variant} {...item} />
                ))}
            </div>
        </div>
    );
}
export default function Recommendations() {
    return (
        <section className="w-full">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <Column
                    heading="Amplify"
                    sub="Positive narratives to push"
                    items={amplify}
                    variant="amplify"
                    headingColor="text-lime-700"
                    bg="bg-lime-50"
                />
                <Column
                    heading="Fix"
                    sub="Issues to resolve at the root"
                    items={fix}
                    variant="fix"
                    headingColor="text-red-700"
                    bg="bg-red-50"
                />
            </div>
            <WatchSection />
        </section>
    );
}
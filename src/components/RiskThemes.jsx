import React from "react";
const TONES = {
    red: "bg-[#B5121B]",
    orange: "bg-[#D9731A]",
    amber: "bg-[#B8860B]",
};
const themes = [
    {
        tag: "High · Rising",
        tone: "red",
        title: "Smart Meters",
        points: [
            "Mentions doubled in the final four weeks (17 → 35 a week) as meter replacements expanded to new areas. 'Meter running fast' is 41% of the lens.",
            "A reshared video claiming new meters 'double your bill' (posted 3 Nov) drew 2,400+ shares and now appears in replies to unrelated complaints.",
            "About 1 in 3 high-bill complaints in Billing now mention the new meter, so the story is spilling across lenses.",
        ],
    },
    {
        tag: "High · Sustained",
        tone: "red",
        title: "Power Reliability & Outages",
        points: [
            "The largest lens: 386 mentions (17%), 85% negative, steady at about 30 a week across the period.",
            "The week of 22 Sep (heat-and-humidity spell and storms) hit 3x the weekly average. Videos of dark streets get about 5x the engagement.",
            "Appliance-damage claims increasingly tag consumer forums and ask for compensation.",
        ],
    },
    {
        tag: "High · Episodic",
        tone: "red",
        title: "Billing & Payments",
        points: [
            "342 mentions, 78% negative, peaking in the week after each monthly bill run.",
            "'Payment debited but not reflected' (21%) leads to disconnection notices, the fastest-escalating threads on X.",
        ],
    },
    {
        tag: "Medium · New",
        tone: "orange",
        title: "Safety & Scam Alerts",
        points: [
            "A new wave of fake 'power will be disconnected tonight' SMS began in late October and now makes up 46% of the lens.",
            "Customers tag the brand to ask whether messages are genuine. The median reply time of about 9 hours is long enough for victims to pay.",
        ],
    },
    {
        tag: "Medium · Episodic",
        tone: "orange",
        title: "Tariffs & Charges",
        points: [
            "Surcharge confusion (37%) spikes whenever the surcharge line on the bill changes.",
            "Bill screenshots asking 'what is this charge?' draw long comment threads that peers and news pages pick up.",
        ],
    },
    {
        tag: "Structural",
        tone: "amber",
        title: "Customer Service & Requests",
        points: [
            "The common thread behind the other lenses: 34% of mentions involve multiple follow-ups, with a median of about 4.5 days from first post to resolution.",
            "'Closed without resolution' is the top trigger for grievance-forum escalation. Employee reviews describe the same backlog.",
        ],
    },
];
function ThemeCard({ tag, tone, title, points }) {
    return (
        <article className="flex flex-col overflow-hidden rounded-md border border-gray-200 bg-white shadow-sm">
            {/* Severity Tag */}
            <div
                className={`${TONES[tone]} px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-white`}
            >
                {tag}
            </div>
            {/* Theme Content */}
            <div className="flex-1 px-4 pb-5 pt-4">
                <h3 className="mb-3 text-sm font-semibold text-gray-900">
                    {title}
                </h3>
                <ul className="space-y-2.5">
                    {points.map((p, i) => (
                        <li
                            key={i}
                            className="flex gap-2 text-[13px] leading-[1.55] text-gray-600"
                        >
                            <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-gray-500" />
                            <span>{p}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </article>
    );
}
export default function RiskThemes() {
    return (
        <section className="w-full rounded-lg bg-gray-50 p-4 sm:p-6">
            {/* Section Heading */}
            <h2 className="text-[22px] font-semibold text-gray-900">
                Six risk themes, ranked by severity and momentum
            </h2>
            {/* Description */}
            <p className="mt-1 text-[13px] leading-[1.55] text-gray-500">
                Severity reflects volume, negativity, reach and how directly the brand
                is at fault. Momentum reflects the direction of weekly volume in the
                final four weeks of the period.
            </p>
            {/* Theme Cards */}
            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {themes.map((t) => (
                    <ThemeCard key={t.title} {...t} />
                ))}
            </div>
            {/* Strength Banner */}
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-md bg-lime-50 px-4 py-3 text-[13px] leading-[1.55] text-gray-700">
                <span className="rounded bg-green-800 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    Strength
                </span>
                <span>
                    <strong className="font-semibold">
                        Strengths to amplify:
                    </strong>{" "}
                    Outage Communication · Rooftop Solar · Sustainability &amp; Brand
                    Trust → see Recommendations
                </span>
            </div>
        </section>
    );
}
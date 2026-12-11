/* dashboard.js */
"use strict";

const COLORS = ["#7c3aed","#3b82f6","#22c55e","#f59e0b","#ec4899","#14b8a6","#ef4444","#a855f7"];

function makeChart(id, type, labels, datasets, opts = {}) {
  const ctx = document.getElementById(id)?.getContext("2d");
  if (!ctx) return;
  return new Chart(ctx, {
    type,
    data: { labels, datasets },
    options: {
      responsive: true,
      animation: { duration: 800 },
      plugins: {
        legend: { labels: { color: "#8b949e", font: { size: 11 } } },
        ...opts.plugins,
      },
      scales: opts.scales || {},
    },
  });
}

const darkScales = {
  x: { ticks: { color: "#8b949e" }, grid: { color: "#30363d" } },
  y: { ticks: { color: "#8b949e" }, grid: { color: "#30363d" }, beginAtZero: true },
};

// ── Branch chart ──────────────────────────────────
const branchData = STATS.placement_by_branch;
makeChart(
  "branchChart", "bar",
  branchData.map(d => d.branch),
  [{
    label: "Placement Rate (%)",
    data: branchData.map(d => d.rate),
    backgroundColor: COLORS,
    borderRadius: 6,
    borderSkipped: false,
  }],
  {
    plugins: { legend: { display: false } },
    scales: darkScales,
  }
);

// ── Tier chart ────────────────────────────────────
const tierData = STATS.placement_by_tier.sort((a,b) => a.tier.localeCompare(b.tier));
makeChart(
  "tierChart", "doughnut",
  tierData.map(d => d.tier),
  [{
    data: tierData.map(d => d.rate),
    backgroundColor: ["#7c3aed","#3b82f6","#22c55e"],
    borderColor: "#161b22",
    borderWidth: 3,
    hoverOffset: 10,
  }],
  {
    plugins: {
      legend: { position: "bottom", labels: { color: "#8b949e", font: { size: 11 }, padding: 15 } },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.label}: ${ctx.parsed}%`,
        },
      },
    },
  }
);

// ── CGPA vs placement ─────────────────────────────
const cgpaData = STATS.cgpa_placement;
makeChart(
  "cgpaChart", "line",
  cgpaData.map(d => d.cgpa_range),
  [{
    label: "Placement Rate (%)",
    data: cgpaData.map(d => d.placement_rate),
    borderColor: "#a855f7",
    backgroundColor: "rgba(168,85,247,.15)",
    fill: true,
    tension: 0.4,
    pointBackgroundColor: "#a855f7",
    pointRadius: 4,
  }],
  {
    scales: darkScales,
    plugins: { legend: { display: false } },
  }
);

// ── Salary histogram ──────────────────────────────
const hist = STATS.salary_histogram;
const edges = hist.edges;
const binLabels = edges.slice(0, -1).map((v, i) => `${v.toFixed(1)}–${edges[i+1].toFixed(1)}`);
makeChart(
  "salaryHistChart", "bar",
  binLabels,
  [{
    label: "Students",
    data: hist.counts,
    backgroundColor: "rgba(34,197,94,.6)",
    borderColor: "#22c55e",
    borderWidth: 1,
    borderRadius: 4,
    borderSkipped: false,
  }],
  {
    scales: darkScales,
    plugins: { legend: { display: false } },
  }
);

// ── Internship impact ─────────────────────────────
const internData = STATS.internship_impact;
makeChart(
  "internChart", "bar",
  internData.map(d => d.internships + " Internship(s)"),
  [{
    label: "Placement Rate (%)",
    data: internData.map(d => d.rate),
    backgroundColor: ["#ef4444","#f59e0b","#22c55e","#14b8a6","#3b82f6","#7c3aed"],
    borderRadius: 6,
    borderSkipped: false,
  }],
  {
    scales: darkScales,
    plugins: { legend: { display: false } },
  }
);

// ── Skill correlation ─────────────────────────────
const skillCorr = STATS.skill_correlations;
const skillNames = {
  coding_skill_score:          "Coding",
  aptitude_score:              "Aptitude",
  communication_skill_score:   "Communication",
  logical_reasoning_score:     "Logical",
  mock_interview_score:        "Mock Interview",
};
makeChart(
  "skillCorrChart", "bar",
  Object.keys(skillCorr).map(k => skillNames[k] || k),
  [{
    label: "Correlation with Placement",
    data: Object.values(skillCorr),
    backgroundColor: Object.values(skillCorr).map(v => v >= 0 ? "rgba(34,197,94,.7)" : "rgba(239,68,68,.7)"),
    borderColor: Object.values(skillCorr).map(v => v >= 0 ? "#22c55e" : "#ef4444"),
    borderWidth: 1,
    borderRadius: 5,
    borderSkipped: false,
  }],
  {
    scales: {
      ...darkScales,
      y: { ...darkScales.y, min: -0.1, max: 0.5 },
    },
    plugins: { legend: { display: false } },
  }
);

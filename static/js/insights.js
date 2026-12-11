/* insights.js */
"use strict";

// Feature importance bar chart
const fi     = FEATURE_IMPORTANCE;
const labels = Object.keys(fi).map(k => k.replace(/_/g," "));
const values = Object.values(fi);

const GRADIENT_COLORS = [
  "#7c3aed","#8b3cf7","#9b44f0","#a855f7","#b565f5",
  "#3b82f6","#4c94f5","#22c55e","#34d471","#f59e0b",
  "#fbbf24","#ec4899","#f471b5","#14b8a6","#2dd4bf",
];

const ctx = document.getElementById("featureImportanceChart")?.getContext("2d");
if (ctx) {
  new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Feature Importance",
        data: values,
        backgroundColor: GRADIENT_COLORS.slice(0, values.length),
        borderRadius: 6,
        borderSkipped: false,
      }],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      scales: {
        x: {
          ticks: { color: "#8b949e" },
          grid: { color: "#30363d" },
          beginAtZero: true,
        },
        y: {
          ticks: { color: "#e6edf3", font: { size: 11 } },
          grid: { color: "#30363d" },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => ` Importance: ${(ctx.parsed.x * 100).toFixed(2)}%`,
          },
        },
      },
      animation: { duration: 900 },
    },
  });
}

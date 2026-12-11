/* predict.js – handles the prediction form */
"use strict";

let radarChart  = null;
let gaugeChart  = null;

document.getElementById("predictForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = document.getElementById("predictBtn");
  btn.disabled = true;
  btn.innerHTML = '<span class="loader"></span><span>Analysing…</span>';

  const formData = new FormData(e.target);

  try {
    const res = await fetch("/predict", { method: "POST", body: formData });
    const data = await res.json();
    if (!res.ok || data.error) throw new Error(data.error || "Prediction failed");
    renderResults(data);
  } catch (err) {
    alert("Error: " + err.message);
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span class="btn-icon">🔮</span><span class="btn-text">Predict My Placement</span>';
  }
});

function renderResults(data) {
  document.querySelector(".results-placeholder").style.display = "none";
  const rc = document.getElementById("resultsContent");
  rc.style.display = "flex";
  rc.style.flexDirection = "column";
  rc.style.gap = "1rem";

  // ── Probability gauge ──────────────────────────────────
  const prob = data.placement_prob;
  document.getElementById("probPct").textContent = prob + "%";
  const label = prob >= 75 ? "High Chance 🎉"
               : prob >= 50 ? "Moderate Chance 👍"
               : prob >= 30 ? "Low Chance 😐"
               : "Very Low 😟";
  const labelEl = document.getElementById("probLabel");
  labelEl.textContent = label;
  labelEl.style.color = prob >= 75 ? "#22c55e"
                      : prob >= 50 ? "#f59e0b"
                      : "#ef4444";

  // Donut gauge
  if (gaugeChart) gaugeChart.destroy();
  const gCtx = document.getElementById("gaugeChart").getContext("2d");
  gaugeChart = new Chart(gCtx, {
    type: "doughnut",
    data: {
      datasets: [{
        data: [prob, 100 - prob],
        backgroundColor: [gaugeColor(prob), "#1c2333"],
        borderWidth: 0,
        circumference: 180,
        rotation: 270,
        borderRadius: 6,
      }],
    },
    options: {
      cutout: "75%",
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      animation: { animateRotate: true, duration: 900 },
    },
  });

  // Profile bar
  const ps = data.profile_score;
  document.getElementById("profileScore").textContent = ps.toFixed(0);
  document.getElementById("profileBar").style.width = ps + "%";

  // ── Salary ────────────────────────────────────────────
  document.getElementById("salaryMain").textContent  = "₹" + data.predicted_salary;
  document.getElementById("salaryRange").textContent = `₹${data.salary_low} – ₹${data.salary_high} LPA`;

  // ── Radar ─────────────────────────────────────────────
  if (radarChart) radarChart.destroy();
  const rCtx = document.getElementById("radarChart").getContext("2d");
  radarChart = new Chart(rCtx, {
    type: "radar",
    data: {
      labels: data.radar.labels,
      datasets: [{
        label: "Your Skills",
        data: data.radar.values,
        backgroundColor: "rgba(168,85,247,.2)",
        borderColor: "#a855f7",
        pointBackgroundColor: "#a855f7",
        pointBorderColor: "#fff",
        borderWidth: 2,
        pointRadius: 4,
      }],
    },
    options: {
      scales: {
        r: {
          min: 0, max: 100,
          ticks: { color: "#8b949e", font: { size: 9 }, stepSize: 20 },
          grid: { color: "#30363d" },
          pointLabels: { color: "#e6edf3", font: { size: 10 } },
          angleLines: { color: "#30363d" },
        },
      },
      plugins: { legend: { display: false } },
    },
  });

  // ── Job roles ─────────────────────────────────────────
  const rolesEl = document.getElementById("jobRoles");
  const icons = ["🚀","💼","🔧","🌐","📊","⚙️","🛡️","🤖"];
  rolesEl.innerHTML = data.job_roles.map((r, i) =>
    `<div class="job-role-item">${icons[i % icons.length]} ${r}</div>`
  ).join("");

  // ── Tips ──────────────────────────────────────────────
  const tipsEl = document.getElementById("improveTips");
  if (data.improvement_tips.length === 0) {
    tipsEl.innerHTML = `<div class="tip-item"><span class="tip-icon">🎉</span><span>Great profile! You're well-positioned for top placements.</span></div>`;
  } else {
    tipsEl.innerHTML = data.improvement_tips.map(t =>
      `<div class="tip-item"><span class="tip-icon">${t.icon}</span><span>${t.text}</span></div>`
    ).join("");
  }

  // Scroll results into view on mobile
  document.getElementById("resultsContent").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function gaugeColor(prob) {
  if (prob >= 75) return "#22c55e";
  if (prob >= 50) return "#f59e0b";
  if (prob >= 30) return "#3b82f6";
  return "#ef4444";
}

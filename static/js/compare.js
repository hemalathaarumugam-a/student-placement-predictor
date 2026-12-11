/* compare.js */
"use strict";

function extractFormData(containerId) {
  const container = document.getElementById(containerId);
  const data = {};
  container.querySelectorAll("input, select").forEach(el => {
    const cls = el.className.split(" ").find(c => c !== "form-group" && c !== "");
    if (cls) data[cls] = el.value;
  });
  return data;
}

async function runCompare() {
  const p1 = extractFormData("form1");
  const p2 = extractFormData("form2");

  // Fill defaults
  const defaults = {
    age: "21", gender: "Male", hackathons_participated: "1",
    linkedin_connections: "100", extracurricular_score: "5",
    leadership_score: "5", volunteer_experience: "No",
    sleep_hours: "7", study_hours_per_day: "4",
  };
  [p1, p2].forEach(p => {
    Object.keys(defaults).forEach(k => { if (!p[k]) p[k] = defaults[k]; });
  });

  const btn = document.querySelector(".compare-btn-row .btn-predict");
  btn.disabled = true;
  btn.innerHTML = '<span class="loader"></span><span>Comparing…</span>';

  try {
    const res = await fetch("/api/compare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profile1: p1, profile2: p2 }),
    });
    const data = await res.json();
    if (!res.ok || data.error) throw new Error(data.error || "Compare failed");
    renderCompare(data.results);
  } catch (err) {
    alert("Error: " + err.message);
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span>⚖️</span> Compare Profiles';
  }
}

let charts = {};

function renderCompare(results) {
  const [r1, r2] = results;
  const panel = document.getElementById("compareResults");
  panel.style.display = "block";

  const darkScales = {
    x: { ticks: { color: "#8b949e" }, grid: { color: "#30363d" } },
    y: { ticks: { color: "#8b949e" }, grid: { color: "#30363d" }, beginAtZero: true },
  };

  // Placement probability bar chart
  if (charts.proba) charts.proba.destroy();
  charts.proba = new Chart(document.getElementById("compareProbaChart").getContext("2d"), {
    type: "bar",
    data: {
      labels: ["Profile A", "Profile B"],
      datasets: [{
        label: "Placement Probability (%)",
        data: [r1.placement_prob, r2.placement_prob],
        backgroundColor: ["rgba(59,130,246,.8)", "rgba(168,85,247,.8)"],
        borderColor: ["#3b82f6","#a855f7"],
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      }],
    },
    options: {
      scales: { ...darkScales, y: { ...darkScales.y, max: 100 } },
      plugins: { legend: { display: false } },
    },
  });

  // Salary bar chart
  if (charts.salary) charts.salary.destroy();
  charts.salary = new Chart(document.getElementById("compareSalaryChart").getContext("2d"), {
    type: "bar",
    data: {
      labels: ["Profile A", "Profile B"],
      datasets: [{
        label: "Expected Salary (LPA)",
        data: [r1.predicted_salary, r2.predicted_salary],
        backgroundColor: ["rgba(34,197,94,.8)","rgba(245,158,11,.8)"],
        borderColor: ["#22c55e","#f59e0b"],
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      }],
    },
    options: {
      scales: darkScales,
      plugins: { legend: { display: false } },
    },
  });

  // Radar A
  if (charts.radarA) charts.radarA.destroy();
  charts.radarA = makeRadar("radarA", r1.radar, "#3b82f6");

  // Radar B
  if (charts.radarB) charts.radarB.destroy();
  charts.radarB = makeRadar("radarB", r2.radar, "#a855f7");

  // Verdict
  const winner = r1.placement_prob >= r2.placement_prob ? "Profile A" : "Profile B";
  const diff   = Math.abs(r1.placement_prob - r2.placement_prob).toFixed(1);
  const salWinner = r1.predicted_salary >= r2.predicted_salary ? "Profile A" : "Profile B";

  document.getElementById("compareVerdict").innerHTML = `
    <h3>🏆 Verdict</h3>
    <p><strong>${winner}</strong> has a ${diff}% higher placement probability.</p>
    <p style="margin-top:.4rem;color:var(--text2)"><strong>${salWinner}</strong> is expected to earn more (₹${Math.max(r1.predicted_salary, r2.predicted_salary)} LPA).</p>
  `;

  panel.scrollIntoView({ behavior: "smooth" });
}

function makeRadar(id, radarData, color) {
  return new Chart(document.getElementById(id).getContext("2d"), {
    type: "radar",
    data: {
      labels: radarData.labels,
      datasets: [{
        data: radarData.values,
        backgroundColor: color + "33",
        borderColor: color,
        pointBackgroundColor: color,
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
}

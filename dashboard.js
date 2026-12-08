// dashboard.js: loads the data file and fills in the Dashboard section.

// Step 1: download the data file that the daily job writes.
fetch("data/dashboard.json")
  .then(function (response) { return response.json(); })
  .then(drawDashboard)
  .catch(function () {
    document.getElementById("dash-name").textContent = "Data could not be loaded.";
  });

// Turns 0.0123 into "+1.23%" (with a plus sign for gains).
function formatPercent(change) {
  var sign = change >= 0 ? "+" : "";
  return sign + (change * 100).toFixed(2) + "%";
}

// Step 2: use the data to fill in the title, stat tiles, chart and table.
function drawDashboard(data) {
  var prices = data.prices;
  var dates = prices.map(function (row) { return row.date; });
  var closes = prices.map(function (row) { return row.close; });
  var last = closes[closes.length - 1];

  // Title, "Sample data" badge and the note under the chart
  document.getElementById("dash-name").textContent = data.title;
  document.getElementById("dash-sample").hidden = !data.is_sample;
  document.getElementById("dash-note").textContent =
    data.source + " Last updated " + data.updated + ".";

  // Stat tiles: last close, change vs. yesterday, change vs. 30 trading days ago
  document.getElementById("stat-last").textContent = last.toFixed(2);
  document.getElementById("stat-day").textContent =
    formatPercent(last / closes[closes.length - 2] - 1);
  document.getElementById("stat-month").textContent =
    formatPercent(last / closes[Math.max(0, closes.length - 31)] - 1);

  // Line chart (Chart.js). One series, so no legend is needed.
  var styles = getComputedStyle(document.documentElement);
  var accent = styles.getPropertyValue("--accent").trim();
  var muted = styles.getPropertyValue("--muted").trim();

  new Chart(document.getElementById("price-chart"), {
    type: "line",
    data: {
      labels: dates,
      datasets: [{
        label: data.title,
        data: closes,
        borderColor: accent,
        borderWidth: 2,
        pointRadius: 0,          // no dots on every day: keeps the line clean
        pointHoverRadius: 5      // a dot appears only where you hover
      }]
    },
    options: {
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },  // hover anywhere on a day
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: muted, maxTicksLimit: 5, maxRotation: 0 }, grid: { display: false } },
        y: { ticks: { color: muted }, grid: { color: "rgba(255,255,255,0.08)" } }
      }
    }
  });

  // Table of the last 10 days, newest first
  var tableBody = document.getElementById("dash-table");
  prices.slice(-10).reverse().forEach(function (row) {
    var tr = document.createElement("tr");
    tr.innerHTML = "<td>" + row.date + "</td><td>" + row.close.toFixed(2) + "</td>";
    tableBody.appendChild(tr);
  });
}

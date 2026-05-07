// Chart rendering for Baby Growth Tracker using Chart.js

const Charts = {
  weightChart: null,
  lengthChart: null,

  // Band colors matching reference image
  colors: {
    redOuter: 'rgba(239, 68, 68, 0.25)',
    yellowMid: 'rgba(250, 204, 21, 0.30)',
    greenCenter: 'rgba(34, 197, 94, 0.35)',
    redLine: 'rgba(239, 68, 68, 0.4)',
    yellowLine: 'rgba(250, 204, 21, 0.4)',
    greenLine: 'rgba(34, 197, 94, 0.4)',
    babyLine: '#818cf8',
    babyPoint: '#6366f1'
  },

  /**
   * Create a growth chart with percentile bands
   * @param {string} canvasId - Canvas element ID
   * @param {string} metric - 'weight' or 'length'
   * @param {string} sex - 'male' or 'female'
   * @param {Array} babyData - [{ageMonths, value}] baby's actual measurements
   * @param {string} unit - 'metric' or 'imperial'
   */
  createGrowthChart(canvasId, metric, sex, babyData, unit) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    const whoData = getWHOData(metric, sex);
    const labels = whoData.months;

    // Convert data if imperial
    const convert = (val) => {
      if (metric === 'weight' && unit === 'imperial') return Convert.kgToLbs(val);
      if (metric === 'length' && unit === 'imperial') return Convert.cmToIn(val);
      return val;
    };

    const pData = (key) => whoData[key].map(v => convert(v));

    // Build datasets: percentile bands from outside in
    const datasets = [
      // 98th percentile (top boundary)
      { label: '98th', data: pData('p98'), borderColor: this.colors.redLine, borderWidth: 1, pointRadius: 0, fill: false, tension: 0.4 },
      // 75-98 band (red/pink)
      { label: '95th', data: pData('p95'), borderColor: 'transparent', borderWidth: 0, pointRadius: 0, fill: '-1', backgroundColor: this.colors.redOuter, tension: 0.4 },
      { label: '90th', data: pData('p90'), borderColor: 'transparent', borderWidth: 0, pointRadius: 0, fill: '-1', backgroundColor: this.colors.redOuter, tension: 0.4 },
      // 75th
      { label: '75th', data: pData('p75'), borderColor: this.colors.yellowLine, borderWidth: 1, pointRadius: 0, fill: '-1', backgroundColor: this.colors.yellowMid, tension: 0.4 },
      // 50th (median)
      { label: '50th', data: pData('p50'), borderColor: this.colors.greenLine, borderWidth: 2, pointRadius: 0, fill: '-1', backgroundColor: this.colors.greenCenter, tension: 0.4, borderDash: [5, 3] },
      // 25th
      { label: '25th', data: pData('p25'), borderColor: this.colors.yellowLine, borderWidth: 1, pointRadius: 0, fill: '-1', backgroundColor: this.colors.greenCenter, tension: 0.4 },
      // 10th
      { label: '10th', data: pData('p10'), borderColor: 'transparent', borderWidth: 0, pointRadius: 0, fill: '-1', backgroundColor: this.colors.yellowMid, tension: 0.4 },
      { label: '5th', data: pData('p5'), borderColor: 'transparent', borderWidth: 0, pointRadius: 0, fill: '-1', backgroundColor: this.colors.redOuter, tension: 0.4 },
      // 2nd percentile (bottom boundary)
      { label: '2nd', data: pData('p2'), borderColor: this.colors.redLine, borderWidth: 1, pointRadius: 0, fill: '-1', backgroundColor: this.colors.redOuter, tension: 0.4 },
    ];

    // Baby's actual data overlay
    if (babyData && babyData.length > 0) {
      const babyPoints = new Array(25).fill(null);
      babyData.forEach(d => {
        const monthIdx = Math.round(d.ageMonths);
        if (monthIdx >= 0 && monthIdx <= 24) {
          babyPoints[monthIdx] = convert(d.value);
        }
      });

      datasets.push({
        label: 'Your Baby',
        data: babyPoints,
        borderColor: this.colors.babyLine,
        backgroundColor: this.colors.babyPoint,
        borderWidth: 3,
        pointRadius: 6,
        pointHoverRadius: 8,
        pointStyle: 'circle',
        fill: false,
        tension: 0.3,
        spanGaps: true,
        order: -1
      });
    }

    const yLabel = metric === 'weight'
      ? (unit === 'imperial' ? 'Weight (lbs)' : 'Weight (kg)')
      : (unit === 'imperial' ? 'Length (in)' : 'Length (cm)');

    const chartKey = metric === 'weight' ? 'weightChart' : 'lengthChart';
    if (this[chartKey]) this[chartKey].destroy();

    this[chartKey] = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          filler: { propagate: false },
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            titleFont: { family: 'Inter', size: 13 },
            bodyFont: { family: 'Inter', size: 12 },
            borderColor: 'rgba(99, 102, 241, 0.3)',
            borderWidth: 1,
            padding: 12,
            cornerRadius: 8,
            filter: (item) => item.dataset.label === 'Your Baby' || ['2nd', '25th', '50th', '75th', '98th'].includes(item.dataset.label),
            callbacks: {
              title: (items) => `Age: ${items[0].label} months`,
              label: (item) => {
                const val = item.parsed.y;
                if (val === null) return null;
                if (metric === 'weight') {
                  return `${item.dataset.label}: ${unit === 'imperial' ? val.toFixed(1) + ' lbs' : val.toFixed(2) + ' kg'}`;
                }
                return `${item.dataset.label}: ${unit === 'imperial' ? val.toFixed(1) + ' in' : val.toFixed(1) + ' cm'}`;
              }
            }
          }
        },
        scales: {
          x: {
            title: { display: true, text: 'Age (months)', color: '#94a3b8', font: { family: 'Inter', size: 12 } },
            grid: { color: 'rgba(148, 163, 184, 0.1)' },
            ticks: { color: '#94a3b8', font: { family: 'Inter' } }
          },
          y: {
            title: { display: true, text: yLabel, color: '#94a3b8', font: { family: 'Inter', size: 12 } },
            grid: { color: 'rgba(148, 163, 184, 0.1)' },
            ticks: { color: '#94a3b8', font: { family: 'Inter' } }
          }
        }
      }
    });

    return this[chartKey];
  },

  destroyAll() {
    if (this.weightChart) { this.weightChart.destroy(); this.weightChart = null; }
    if (this.lengthChart) { this.lengthChart.destroy(); this.lengthChart = null; }
  }
};

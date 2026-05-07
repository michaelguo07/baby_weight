// Chart rendering for Baby Growth Tracker using Chart.js

const Charts = {
  weightChart: null,
  lengthChart: null,
  weightVelocityChart: null,
  lengthVelocityChart: null,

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
   */
  createGrowthChart(canvasId, metric, sex, babyData, unit) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    const whoData = getWHOData(metric, sex);
    const labels = whoData.months;

    const convert = (val) => {
      if (metric === 'weight' && unit === 'imperial') return Convert.kgToLbs(val);
      if (metric === 'length' && unit === 'imperial') return Convert.cmToIn(val);
      return val;
    };

    const pData = (key) => whoData[key].map(v => convert(v));

    const datasets = [
      { label: '98th', data: pData('p98'), borderColor: this.colors.redLine, borderWidth: 1, pointRadius: 0, fill: false, tension: 0.4 },
      { label: '95th', data: pData('p95'), borderColor: 'transparent', borderWidth: 0, pointRadius: 0, fill: '-1', backgroundColor: this.colors.redOuter, tension: 0.4 },
      { label: '90th', data: pData('p90'), borderColor: 'transparent', borderWidth: 0, pointRadius: 0, fill: '-1', backgroundColor: this.colors.redOuter, tension: 0.4 },
      { label: '75th', data: pData('p75'), borderColor: this.colors.yellowLine, borderWidth: 1, pointRadius: 0, fill: '-1', backgroundColor: this.colors.yellowMid, tension: 0.4 },
      { label: '50th', data: pData('p50'), borderColor: this.colors.greenLine, borderWidth: 2, pointRadius: 0, fill: '-1', backgroundColor: this.colors.greenCenter, tension: 0.4, borderDash: [5, 3] },
      { label: '25th', data: pData('p25'), borderColor: this.colors.yellowLine, borderWidth: 1, pointRadius: 0, fill: '-1', backgroundColor: this.colors.greenCenter, tension: 0.4 },
      { label: '10th', data: pData('p10'), borderColor: 'transparent', borderWidth: 0, pointRadius: 0, fill: '-1', backgroundColor: this.colors.yellowMid, tension: 0.4 },
      { label: '5th', data: pData('p5'), borderColor: 'transparent', borderWidth: 0, pointRadius: 0, fill: '-1', backgroundColor: this.colors.redOuter, tension: 0.4 },
      { label: '2nd', data: pData('p2'), borderColor: this.colors.redLine, borderWidth: 1, pointRadius: 0, fill: '-1', backgroundColor: this.colors.redOuter, tension: 0.4 },
    ];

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

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(100, 116, 139, 0.15)';
    const textColor = isDark ? '#94a3b8' : '#64748b';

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
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)',
            titleColor: isDark ? '#f1f5f9' : '#1e293b',
            bodyColor: isDark ? '#cbd5e1' : '#475569',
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
                if (metric === 'weight') return `${item.dataset.label}: ${unit === 'imperial' ? val.toFixed(1) + ' lbs' : val.toFixed(2) + ' kg'}`;
                return `${item.dataset.label}: ${unit === 'imperial' ? val.toFixed(1) + ' in' : val.toFixed(1) + ' cm'}`;
              }
            }
          }
        },
        scales: {
          x: {
            title: { display: true, text: 'Age (months)', color: textColor, font: { family: 'Inter', size: 12 } },
            grid: { color: gridColor },
            ticks: { color: textColor, font: { family: 'Inter' } }
          },
          y: {
            title: { display: true, text: yLabel, color: textColor, font: { family: 'Inter', size: 12 } },
            grid: { color: gridColor },
            ticks: { color: textColor, font: { family: 'Inter' } }
          }
        }
      }
    });

    return this[chartKey];
  },

  /**
   * Create a growth velocity chart (rate of change between measurements)
   */
  createVelocityChart(canvasId, metric, measurements, dob, unit) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');

    if (measurements.length < 2) {
      const chartKey = metric === 'weight' ? 'weightVelocityChart' : 'lengthVelocityChart';
      if (this[chartKey]) this[chartKey].destroy();
      this[chartKey] = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
      ctx.fillStyle = isDark ? '#64748b' : '#94a3b8';
      ctx.font = '14px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('Need at least 2 measurements to show growth velocity', canvas.width / 2, canvas.height / 2);
      return null;
    }

    const velocityData = [];
    for (let i = 1; i < measurements.length; i++) {
      const prev = measurements[i - 1];
      const curr = measurements[i];
      const prevAge = ageInMonths(dob, prev.date);
      const currAge = ageInMonths(dob, curr.date);
      const ageDiffWeeks = (currAge - prevAge) * 4.33;
      if (ageDiffWeeks <= 0) continue;

      let rate;
      if (metric === 'weight') {
        const diffKg = curr.weightKg - prev.weightKg;
        const diffG = diffKg * 1000;
        rate = unit === 'imperial' ? Convert.kgToLbs(diffKg) / ageDiffWeeks : diffG / ageDiffWeeks;
      } else {
        const diffCm = curr.lengthCm - prev.lengthCm;
        rate = unit === 'imperial' ? Convert.cmToIn(diffCm) / ageDiffWeeks : diffCm / ageDiffWeeks;
      }

      velocityData.push({
        label: `${formatAge(prevAge)} → ${formatAge(currAge)}`,
        value: Math.round(rate * 100) / 100,
        midAge: (prevAge + currAge) / 2
      });
    }

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(100, 116, 139, 0.15)';
    const textColor = isDark ? '#94a3b8' : '#64748b';

    const yLabel = metric === 'weight'
      ? (unit === 'imperial' ? 'lbs/week' : 'g/week')
      : (unit === 'imperial' ? 'in/week' : 'cm/week');

    const chartKey = metric === 'weight' ? 'weightVelocityChart' : 'lengthVelocityChart';
    if (this[chartKey]) this[chartKey].destroy();

    this[chartKey] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: velocityData.map(d => d.label),
        datasets: [{
          label: `Growth Rate (${yLabel})`,
          data: velocityData.map(d => d.value),
          backgroundColor: velocityData.map(d =>
            d.value > 0 ? 'rgba(34, 197, 94, 0.6)' : 'rgba(239, 68, 68, 0.6)'
          ),
          borderColor: velocityData.map(d =>
            d.value > 0 ? '#22c55e' : '#ef4444'
          ),
          borderWidth: 1,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)',
            titleColor: isDark ? '#f1f5f9' : '#1e293b',
            bodyColor: isDark ? '#cbd5e1' : '#475569',
            titleFont: { family: 'Inter' },
            bodyFont: { family: 'Inter' },
            borderColor: 'rgba(99, 102, 241, 0.3)',
            borderWidth: 1,
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: (item) => `Rate: ${item.parsed.y} ${yLabel}`
            }
          }
        },
        scales: {
          x: {
            grid: { color: gridColor },
            ticks: { color: textColor, font: { family: 'Inter', size: 11 }, maxRotation: 45 }
          },
          y: {
            title: { display: true, text: yLabel, color: textColor, font: { family: 'Inter', size: 12 } },
            grid: { color: gridColor },
            ticks: { color: textColor, font: { family: 'Inter' } }
          }
        }
      }
    });

    return this[chartKey];
  },

  destroyAll() {
    ['weightChart', 'lengthChart', 'weightVelocityChart', 'lengthVelocityChart'].forEach(key => {
      if (this[key]) { this[key].destroy(); this[key] = null; }
    });
  }
};

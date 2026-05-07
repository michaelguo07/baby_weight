// Main App Controller for Baby Growth Tracker

const App = {
  currentBabyId: null,
  currentUnit: 'imperial',

  init() {
    this.currentUnit = Storage.getUnit();
    this.initTheme();
    this.bindGlobalEvents();
    if (Storage.hasData()) {
      const babies = Storage.getAllBabies();
      this.currentBabyId = babies[0].id;
      this.showDashboard();
    } else {
      this.showWelcome();
    }
  },

  bindGlobalEvents() {
    // Unit toggle
    document.getElementById('unitToggle')?.addEventListener('change', (e) => {
      this.currentUnit = e.target.checked ? 'metric' : 'imperial';
      Storage.setUnit(this.currentUnit);
      this.updateUnitLabels();
      if (document.getElementById('dashboardScreen').classList.contains('active')) {
        this.showDashboard();
      }
      if (document.getElementById('chartsScreen').classList.contains('active')) {
        this.showCharts();
      }
    });
    // Theme toggle
    document.getElementById('themeToggleBtn')?.addEventListener('click', () => this.toggleTheme());
  },

  // --- Navigation ---
  showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const screen = document.getElementById(screenId);
    if (screen) {
      screen.classList.add('active');
      // Trigger entrance animation
      screen.style.animation = 'none';
      screen.offsetHeight; // reflow
      screen.style.animation = 'fadeSlideIn 0.5s ease forwards';
    }
  },

  showWelcome() {
    this.showScreen('welcomeScreen');
    document.getElementById('getStartedBtn').onclick = () => this.showSetupForm();
  },

  // --- Setup Form ---
  showSetupForm(editBabyId) {
    this.showScreen('setupScreen');
    const form = document.getElementById('babySetupForm');
    form.reset();
    document.getElementById('setupTitle').textContent = editBabyId ? 'Edit Baby' : 'Add Your Baby';

    if (editBabyId) {
      const baby = Storage.getBaby(editBabyId);
      if (baby) {
        document.getElementById('babyName').value = baby.name;
        document.getElementById('babySex').value = baby.sex;
        document.getElementById('babyDob').value = baby.dob;
        // Birth weight
        if (this.currentUnit === 'imperial') {
          const { lbs, oz } = Convert.lbsToLbsOz(Convert.kgToLbs(baby.birthWeightKg));
          document.getElementById('birthWeightLbs').value = lbs;
          document.getElementById('birthWeightOz').value = oz;
        } else {
          document.getElementById('birthWeightKg').value = baby.birthWeightKg.toFixed(2);
        }
        // Birth length
        if (this.currentUnit === 'imperial') {
          document.getElementById('birthLengthIn').value = Convert.cmToIn(baby.birthLengthCm).toFixed(1);
        } else {
          document.getElementById('birthLengthCm').value = baby.birthLengthCm.toFixed(1);
        }
        document.getElementById('babyRace').value = baby.race;
        // Parent heights
        if (this.currentUnit === 'imperial') {
          const mom = Convert.inToFtIn(baby.motherHeightIn);
          const dad = Convert.inToFtIn(baby.fatherHeightIn);
          document.getElementById('momHeightFt').value = mom.ft;
          document.getElementById('momHeightIn').value = mom.inches;
          document.getElementById('dadHeightFt').value = dad.ft;
          document.getElementById('dadHeightIn').value = dad.inches;
        } else {
          document.getElementById('momHeightCm').value = Convert.inToCm(baby.motherHeightIn).toFixed(0);
          document.getElementById('dadHeightCm').value = Convert.inToCm(baby.fatherHeightIn).toFixed(0);
        }
      }
    }

    this.updateUnitLabels();

    form.onsubmit = (e) => {
      e.preventDefault();
      this.handleSetupSubmit(editBabyId);
    };

    document.getElementById('setupBackBtn').onclick = () => {
      if (Storage.hasData()) this.showDashboard();
      else this.showWelcome();
    };
  },

  handleSetupSubmit(editBabyId) {
    const name = document.getElementById('babyName').value.trim();
    const sex = document.getElementById('babySex').value;
    const dob = document.getElementById('babyDob').value;
    const race = document.getElementById('babyRace').value;

    // Parse weight
    let birthWeightKg;
    if (this.currentUnit === 'imperial') {
      const lbs = parseFloat(document.getElementById('birthWeightLbs').value) || 0;
      const oz = parseFloat(document.getElementById('birthWeightOz').value) || 0;
      birthWeightKg = Convert.lbsToKg(Convert.lbsOzToLbs(lbs, oz));
    } else {
      birthWeightKg = parseFloat(document.getElementById('birthWeightKg').value) || 0;
    }

    // Parse length
    let birthLengthCm;
    if (this.currentUnit === 'imperial') {
      birthLengthCm = Convert.inToCm(parseFloat(document.getElementById('birthLengthIn').value) || 0);
    } else {
      birthLengthCm = parseFloat(document.getElementById('birthLengthCm').value) || 0;
    }

    // Parse parent heights
    let motherHeightIn, fatherHeightIn;
    if (this.currentUnit === 'imperial') {
      motherHeightIn = Convert.ftInToIn(
        parseFloat(document.getElementById('momHeightFt').value) || 0,
        parseFloat(document.getElementById('momHeightIn').value) || 0
      );
      fatherHeightIn = Convert.ftInToIn(
        parseFloat(document.getElementById('dadHeightFt').value) || 0,
        parseFloat(document.getElementById('dadHeightIn').value) || 0
      );
    } else {
      motherHeightIn = Convert.cmToIn(parseFloat(document.getElementById('momHeightCm').value) || 0);
      fatherHeightIn = Convert.cmToIn(parseFloat(document.getElementById('dadHeightCm').value) || 0);
    }

    const babyData = { name, sex, dob, race, birthWeightKg, birthLengthCm, motherHeightIn, fatherHeightIn };

    if (editBabyId) {
      Storage.updateBaby(editBabyId, babyData);
      this.currentBabyId = editBabyId;
    } else {
      const newBaby = Storage.addBaby(babyData);
      this.currentBabyId = newBaby.id;
      // Add birth measurement automatically
      Storage.addMeasurement(newBaby.id, {
        date: dob,
        weightKg: birthWeightKg,
        lengthCm: birthLengthCm,
        notes: 'Birth'
      });
    }

    this.showDashboard();
  },

  // --- Dashboard ---
  showDashboard() {
    this.showScreen('dashboardScreen');
    const babies = Storage.getAllBabies();
    if (babies.length === 0) { this.showWelcome(); return; }
    if (!this.currentBabyId || !babies.find(b => b.id === this.currentBabyId)) {
      this.currentBabyId = babies[0].id;
    }

    this.renderBabyTabs(babies);
    this.renderDashboardContent();

    // Bind buttons
    document.getElementById('addBabyBtn').onclick = () => this.showSetupForm();
    document.getElementById('addMeasurementBtn').onclick = () => this.showMeasurementModal();
    document.getElementById('viewChartsBtn').onclick = () => this.showCharts();
    document.getElementById('viewHistoryBtn').onclick = () => this.showHistory();
    document.getElementById('viewFeedingBtn').onclick = () => this.showFeedingLog();
    document.getElementById('viewDiaperBtn').onclick = () => this.showDiaperLog();
    document.getElementById('viewMilestonesBtn').onclick = () => this.showMilestones();
    document.getElementById('viewVaccinesBtn').onclick = () => this.showVaccinations();
    document.getElementById('exportPdfBtn').onclick = () => this.exportPDF();

    // Set unit toggle
    const toggle = document.getElementById('unitToggle');
    if (toggle) toggle.checked = this.currentUnit === 'metric';
  },

  renderBabyTabs(babies) {
    const tabsContainer = document.getElementById('babyTabs');
    tabsContainer.innerHTML = '';
    babies.forEach(b => {
      const tab = document.createElement('button');
      tab.className = `baby-tab ${b.id === this.currentBabyId ? 'active' : ''}`;
      tab.textContent = b.name;
      tab.onclick = () => {
        this.currentBabyId = b.id;
        this.showDashboard();
      };
      tabsContainer.appendChild(tab);
    });
  },

  renderDashboardContent() {
    const baby = Storage.getBaby(this.currentBabyId);
    if (!baby) return;
    const measurements = Storage.getMeasurements(this.currentBabyId);
    const currentAge = ageInMonths(baby.dob);
    const predicted = predictAdultHeight(baby.motherHeightIn, baby.fatherHeightIn, baby.sex);

    // Baby info card
    document.getElementById('dashBabyName').textContent = baby.name;
    document.getElementById('dashBabyAge').textContent = formatAge(currentAge);
    document.getElementById('dashBabySex').textContent = baby.sex === 'male' ? '♂ Boy' : '♀ Girl';
    document.getElementById('dashPredictedHeight').textContent =
      `${formatHeight(predicted.low, this.currentUnit)} – ${formatHeight(predicted.high, this.currentUnit)}`;

    // Race context
    const raceAvgW = RACE_BIRTH_WEIGHT[baby.race] || 7.35;
    const birthLbs = Convert.kgToLbs(baby.birthWeightKg);
    const diff = birthLbs - raceAvgW;
    const diffText = diff >= 0 ? `+${diff.toFixed(2)}` : diff.toFixed(2);
    document.getElementById('raceAvgWeight').textContent =
      this.currentUnit === 'imperial' ? `${raceAvgW.toFixed(2)} lbs` : `${Convert.lbsToKg(raceAvgW).toFixed(2)} kg`;
    document.getElementById('raceBirthDiff').textContent =
      this.currentUnit === 'imperial' ? `${diffText} lbs` : `${(Convert.lbsToKg(diff)).toFixed(2)} kg`;
    document.getElementById('raceBirthDiff').className = diff >= 0 ? 'stat-positive' : 'stat-negative';
    document.getElementById('raceLabel').textContent = baby.race;

    // Latest measurement stats
    const latest = measurements.length > 0 ? measurements[measurements.length - 1] : null;
    if (latest) {
      const latestAge = ageInMonths(baby.dob, latest.date);
      const wPct = estimatePercentile('weight', baby.sex, latestAge, latest.weightKg);
      const lPct = estimatePercentile('length', baby.sex, latestAge, latest.lengthCm);
      const wStatus = getPercentileStatus(wPct);
      const lStatus = getPercentileStatus(lPct);

      document.getElementById('latestWeight').textContent = formatWeight(latest.weightKg, this.currentUnit);
      document.getElementById('latestWeightPct').textContent = `${Math.round(wPct)}th percentile`;
      document.getElementById('latestWeightPct').style.color = wStatus.color;
      document.getElementById('weightStatusEmoji').textContent = wStatus.emoji;
      document.getElementById('weightStatusLabel').textContent = wStatus.label;
      document.getElementById('weightStatusLabel').style.color = wStatus.color;

      document.getElementById('latestLength').textContent = formatLength(latest.lengthCm, this.currentUnit);
      document.getElementById('latestLengthPct').textContent = `${Math.round(lPct)}th percentile`;
      document.getElementById('latestLengthPct').style.color = lStatus.color;
      document.getElementById('lengthStatusEmoji').textContent = lStatus.emoji;
      document.getElementById('lengthStatusLabel').textContent = lStatus.label;
      document.getElementById('lengthStatusLabel').style.color = lStatus.color;
    } else {
      document.getElementById('latestWeight').textContent = '—';
      document.getElementById('latestWeightPct').textContent = '';
      document.getElementById('latestLength').textContent = '—';
      document.getElementById('latestLengthPct').textContent = '';
    }

    // Edit & delete baby buttons
    document.getElementById('editBabyBtn').onclick = () => this.showSetupForm(this.currentBabyId);
    document.getElementById('deleteBabyBtn').onclick = () => {
      if (confirm(`Delete ${baby.name} and all their data?`)) {
        Storage.deleteBaby(this.currentBabyId);
        this.currentBabyId = null;
        const remaining = Storage.getAllBabies();
        if (remaining.length > 0) {
          this.currentBabyId = remaining[0].id;
          this.showDashboard();
        } else {
          this.showWelcome();
        }
      }
    };
  },

  // --- Measurement Modal ---
  showMeasurementModal(editMeasurement) {
    const modal = document.getElementById('measurementModal');
    modal.classList.add('active');
    const form = document.getElementById('measurementForm');
    form.reset();
    document.getElementById('measureDate').value = new Date().toISOString().split('T')[0];

    this.updateMeasurementUnitLabels();

    if (editMeasurement) {
      document.getElementById('measureDate').value = editMeasurement.date;
      if (this.currentUnit === 'imperial') {
        const { lbs, oz } = Convert.lbsToLbsOz(Convert.kgToLbs(editMeasurement.weightKg));
        document.getElementById('measureWeightLbs').value = lbs;
        document.getElementById('measureWeightOz').value = oz;
        document.getElementById('measureLengthIn').value = Convert.cmToIn(editMeasurement.lengthCm).toFixed(1);
      } else {
        document.getElementById('measureWeightKg').value = editMeasurement.weightKg.toFixed(2);
        document.getElementById('measureLengthCm').value = editMeasurement.lengthCm.toFixed(1);
      }
      document.getElementById('measureNotes').value = editMeasurement.notes || '';
    }

    form.onsubmit = (e) => {
      e.preventDefault();
      this.handleMeasurementSubmit(editMeasurement?.id);
    };

    document.getElementById('closeMeasureModal').onclick = () => modal.classList.remove('active');
    modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('active'); };
  },

  handleMeasurementSubmit(editId) {
    const date = document.getElementById('measureDate').value;
    let weightKg, lengthCm;

    if (this.currentUnit === 'imperial') {
      const lbs = parseFloat(document.getElementById('measureWeightLbs').value) || 0;
      const oz = parseFloat(document.getElementById('measureWeightOz').value) || 0;
      weightKg = Convert.lbsToKg(Convert.lbsOzToLbs(lbs, oz));
      lengthCm = Convert.inToCm(parseFloat(document.getElementById('measureLengthIn').value) || 0);
    } else {
      weightKg = parseFloat(document.getElementById('measureWeightKg').value) || 0;
      lengthCm = parseFloat(document.getElementById('measureLengthCm').value) || 0;
    }
    const notes = document.getElementById('measureNotes').value.trim();

    if (editId) {
      Storage.deleteMeasurement(this.currentBabyId, editId);
    }
    Storage.addMeasurement(this.currentBabyId, { date, weightKg, lengthCm, notes });

    document.getElementById('measurementModal').classList.remove('active');

    // Show quick feedback
    const baby = Storage.getBaby(this.currentBabyId);
    const age = ageInMonths(baby.dob, date);
    const wPct = estimatePercentile('weight', baby.sex, age, weightKg);
    const lPct = estimatePercentile('length', baby.sex, age, lengthCm);
    this.showToast(`Saved! Weight: ${Math.round(wPct)}th pct | Length: ${Math.round(lPct)}th pct`);

    this.showDashboard();
  },

  // --- Charts Screen ---
  showCharts() {
    this.showScreen('chartsScreen');
    const baby = Storage.getBaby(this.currentBabyId);
    if (!baby) return;
    const measurements = Storage.getMeasurements(this.currentBabyId);

    document.getElementById('chartsTitle').textContent = `${baby.name}'s Growth Charts`;

    const weightData = measurements.map(m => ({
      ageMonths: ageInMonths(baby.dob, m.date),
      value: m.weightKg
    }));
    const lengthData = measurements.map(m => ({
      ageMonths: ageInMonths(baby.dob, m.date),
      value: m.lengthCm
    }));

    // Small delay to let canvas render
    setTimeout(() => {
      Charts.createGrowthChart('weightChart', 'weight', baby.sex, weightData, this.currentUnit);
      Charts.createGrowthChart('lengthChart', 'length', baby.sex, lengthData, this.currentUnit);
      Charts.createVelocityChart('weightVelocityChart', 'weight', measurements, baby.dob, this.currentUnit);
      Charts.createVelocityChart('lengthVelocityChart', 'length', measurements, baby.dob, this.currentUnit);
    }, 100);

    document.getElementById('chartsBackBtn').onclick = () => {
      Charts.destroyAll();
      this.showDashboard();
    };
  },

  // --- History Screen ---
  showHistory() {
    this.showScreen('historyScreen');
    const baby = Storage.getBaby(this.currentBabyId);
    if (!baby) return;
    const measurements = Storage.getMeasurements(this.currentBabyId);

    document.getElementById('historyTitle').textContent = `${baby.name}'s Measurements`;
    const tbody = document.getElementById('historyBody');
    tbody.innerHTML = '';

    if (measurements.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No measurements yet. Add your first one!</td></tr>';
      return;
    }

    measurements.forEach(m => {
      const age = ageInMonths(baby.dob, m.date);
      const wPct = estimatePercentile('weight', baby.sex, age, m.weightKg);
      const lPct = estimatePercentile('length', baby.sex, age, m.lengthCm);
      const wStatus = getPercentileStatus(wPct);
      const lStatus = getPercentileStatus(lPct);

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${new Date(m.date).toLocaleDateString()}</td>
        <td>${formatAge(age)}</td>
        <td>${formatWeight(m.weightKg, this.currentUnit)}</td>
        <td><span style="color:${wStatus.color}">${Math.round(wPct)}th ${wStatus.emoji}</span></td>
        <td>${formatLength(m.lengthCm, this.currentUnit)}</td>
        <td><span style="color:${lStatus.color}">${Math.round(lPct)}th ${lStatus.emoji}</span></td>
        <td>
          <button class="btn-icon" title="Delete" data-id="${m.id}">🗑️</button>
        </td>
      `;
      tr.querySelector('.btn-icon').onclick = () => {
        if (confirm('Delete this measurement?')) {
          Storage.deleteMeasurement(this.currentBabyId, m.id);
          this.showHistory();
        }
      };
      tbody.appendChild(tr);
    });

    document.getElementById('historyBackBtn').onclick = () => this.showDashboard();
  },

  // --- Helpers ---
  updateUnitLabels() {
    // Toggle visibility of imperial vs metric input groups
    const isMetric = this.currentUnit === 'metric';
    document.querySelectorAll('.imperial-input').forEach(el => el.style.display = isMetric ? 'none' : '');
    document.querySelectorAll('.metric-input').forEach(el => el.style.display = isMetric ? '' : 'none');
  },

  updateMeasurementUnitLabels() {
    this.updateUnitLabels();
  },

  showToast(message) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('visible'), 10);
    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
};

// Initialize app on load
document.addEventListener('DOMContentLoaded', () => App.init());

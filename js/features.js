// features.js — New feature screens (feeding, diapers, milestones, vaccines, PDF, theme)

Object.assign(App, {

  // --- Theme ---
  initTheme() {
    const theme = Storage.getTheme();
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('themeToggleBtn');
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  },

  toggleTheme() {
    const current = Storage.getTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    Storage.setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    const btn = document.getElementById('themeToggleBtn');
    if (btn) btn.textContent = next === 'dark' ? '☀️' : '🌙';
  },

  // --- Feeding Log ---
  showFeedingLog() {
    this.showScreen('feedingScreen');
    const baby = Storage.getBaby(this.currentBabyId);
    if (!baby) return;
    document.getElementById('feedingTitle').textContent = `${baby.name}'s Feeding Log`;
    const feedings = Storage.getFeedings(this.currentBabyId);
    const today = new Date().toISOString().split('T')[0];
    const todayFeedings = feedings.filter(f => f.datetime && f.datetime.startsWith(today));

    // Today summary
    const breastCount = todayFeedings.filter(f => f.type === 'breast').length;
    const bottleCount = todayFeedings.filter(f => f.type === 'bottle').length;
    const formulaCount = todayFeedings.filter(f => f.type === 'formula').length;
    const totalOz = todayFeedings.reduce((sum, f) => sum + (f.amountOz || 0), 0);
    const totalMin = todayFeedings.reduce((sum, f) => sum + (f.durationMin || 0), 0);

    document.getElementById('feedTodayCount').textContent = todayFeedings.length;
    document.getElementById('feedTodayBreast').textContent = breastCount;
    document.getElementById('feedTodayBottle').textContent = bottleCount;
    document.getElementById('feedTodayFormula').textContent = formulaCount;
    document.getElementById('feedTodayOz').textContent = this.currentUnit === 'imperial' ? `${totalOz.toFixed(1)} oz` : `${(totalOz * 29.574).toFixed(0)} ml`;
    document.getElementById('feedTodayMin').textContent = `${totalMin} min`;

    // Feeding list
    const list = document.getElementById('feedingList');
    list.innerHTML = '';
    if (feedings.length === 0) {
      list.innerHTML = '<div class="empty-state">No feedings logged yet</div>';
    } else {
      feedings.slice(0, 30).forEach(f => {
        const d = new Date(f.datetime);
        const typeEmoji = f.type === 'breast' ? '🤱' : f.type === 'bottle' ? '🍼' : '🧴';
        const detail = f.type === 'breast' ? `${f.durationMin || 0} min` : `${f.amountOz || 0} oz`;
        const div = document.createElement('div');
        div.className = 'log-entry';
        div.innerHTML = `
          <div class="log-entry-left">
            <span class="log-emoji">${typeEmoji}</span>
            <div>
              <div class="log-entry-title">${f.type.charAt(0).toUpperCase() + f.type.slice(1)} — ${detail}</div>
              <div class="log-entry-time">${d.toLocaleDateString()} ${d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</div>
              ${f.notes ? `<div class="log-entry-notes">${f.notes}</div>` : ''}
            </div>
          </div>
          <button class="btn-icon log-delete" data-id="${f.id}">🗑️</button>`;
        div.querySelector('.log-delete').onclick = () => {
          Storage.deleteFeeding(this.currentBabyId, f.id);
          this.showFeedingLog();
        };
        list.appendChild(div);
      });
    }

    document.getElementById('addFeedingBtn').onclick = () => this.showFeedingModal();
    document.getElementById('feedingBackBtn').onclick = () => this.showDashboard();
  },

  showFeedingModal() {
    const modal = document.getElementById('feedingModal');
    modal.classList.add('active');
    const form = document.getElementById('feedingForm');
    form.reset();
    const now = new Date();
    document.getElementById('feedDatetime').value = now.toISOString().slice(0, 16);
    document.getElementById('feedType').value = 'breast';
    this.updateFeedingFields();

    document.getElementById('feedType').onchange = () => this.updateFeedingFields();

    form.onsubmit = (e) => {
      e.preventDefault();
      const type = document.getElementById('feedType').value;
      const datetime = document.getElementById('feedDatetime').value;
      const durationMin = parseFloat(document.getElementById('feedDuration').value) || 0;
      const amountOz = parseFloat(document.getElementById('feedAmount').value) || 0;
      const notes = document.getElementById('feedNotes').value.trim();
      Storage.addFeeding(this.currentBabyId, { type, datetime, durationMin, amountOz, notes });
      modal.classList.remove('active');
      this.showToast('Feeding logged! 🍼');
      this.showFeedingLog();
    };

    document.getElementById('closeFeedingModal').onclick = () => modal.classList.remove('active');
    modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('active'); };
  },

  updateFeedingFields() {
    const type = document.getElementById('feedType').value;
    document.getElementById('feedDurationGroup').style.display = type === 'breast' ? '' : 'none';
    document.getElementById('feedAmountGroup').style.display = type !== 'breast' ? '' : 'none';
  },

  // --- Diaper Log ---
  showDiaperLog() {
    this.showScreen('diaperScreen');
    const baby = Storage.getBaby(this.currentBabyId);
    if (!baby) return;
    document.getElementById('diaperTitle').textContent = `${baby.name}'s Diaper Log`;
    const diapers = Storage.getDiapers(this.currentBabyId);
    const today = new Date().toISOString().split('T')[0];
    const todayDiapers = diapers.filter(d => d.datetime && d.datetime.startsWith(today));

    const wetCount = todayDiapers.filter(d => d.type === 'wet' || d.type === 'both').length;
    const dirtyCount = todayDiapers.filter(d => d.type === 'dirty' || d.type === 'both').length;

    document.getElementById('diaperTodayTotal').textContent = todayDiapers.length;
    document.getElementById('diaperTodayWet').textContent = wetCount;
    document.getElementById('diaperTodayDirty').textContent = dirtyCount;

    // Quick-add buttons
    document.getElementById('quickWet').onclick = () => this.quickAddDiaper('wet');
    document.getElementById('quickDirty').onclick = () => this.quickAddDiaper('dirty');
    document.getElementById('quickBoth').onclick = () => this.quickAddDiaper('both');

    // Diaper list
    const list = document.getElementById('diaperList');
    list.innerHTML = '';
    if (diapers.length === 0) {
      list.innerHTML = '<div class="empty-state">No diapers logged yet</div>';
    } else {
      diapers.slice(0, 30).forEach(d => {
        const dt = new Date(d.datetime);
        const emoji = d.type === 'wet' ? '💧' : d.type === 'dirty' ? '💩' : '💧💩';
        const div = document.createElement('div');
        div.className = 'log-entry';
        div.innerHTML = `
          <div class="log-entry-left">
            <span class="log-emoji">${emoji}</span>
            <div>
              <div class="log-entry-title">${d.type.charAt(0).toUpperCase() + d.type.slice(1)}</div>
              <div class="log-entry-time">${dt.toLocaleDateString()} ${dt.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</div>
            </div>
          </div>
          <button class="btn-icon log-delete" data-id="${d.id}">🗑️</button>`;
        div.querySelector('.log-delete').onclick = () => {
          Storage.deleteDiaper(this.currentBabyId, d.id);
          this.showDiaperLog();
        };
        list.appendChild(div);
      });
    }

    document.getElementById('diaperBackBtn').onclick = () => this.showDashboard();
  },

  quickAddDiaper(type) {
    Storage.addDiaper(this.currentBabyId, { type, datetime: new Date().toISOString() });
    this.showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} diaper logged!`);
    this.showDiaperLog();
  },

  // --- Milestones ---
  showMilestones() {
    this.showScreen('milestonesScreen');
    const baby = Storage.getBaby(this.currentBabyId);
    if (!baby) return;
    document.getElementById('milestonesTitle').textContent = `${baby.name}'s Milestones`;
    const completed = Storage.getCompletedMilestones(this.currentBabyId);
    const currentAge = ageInMonths(baby.dob);
    const container = document.getElementById('milestonesList');
    container.innerHTML = '';

    MILESTONES.forEach(group => {
      const total = group.items.length;
      const done = group.items.filter(m => completed.includes(m.id)).length;
      const pct = Math.round((done / total) * 100);
      const isPast = currentAge >= group.ageMonths;
      const isCurrent = currentAge >= group.ageMonths - 2 && currentAge < group.ageMonths + 3;

      const section = document.createElement('div');
      section.className = `card milestone-group ${isCurrent ? 'milestone-current' : ''}`;
      let itemsHtml = '';
      const categories = [...new Set(group.items.map(i => i.category))];
      categories.forEach(cat => {
        const catItems = group.items.filter(i => i.category === cat);
        itemsHtml += `<div class="milestone-category">${cat}</div>`;
        catItems.forEach(item => {
          const checked = completed.includes(item.id);
          itemsHtml += `
            <label class="milestone-item ${checked ? 'completed' : ''}">
              <input type="checkbox" ${checked ? 'checked' : ''} data-id="${item.id}">
              <span class="milestone-check"></span>
              <span>${item.text}</span>
            </label>`;
        });
      });

      section.innerHTML = `
        <div class="card-header" style="cursor:pointer;">
          <div>
            <span class="card-title">${group.label}</span>
            ${isCurrent ? '<span class="badge badge-accent">Current</span>' : ''}
            ${isPast && pct < 100 ? '<span class="badge badge-warn">Review</span>' : ''}
          </div>
          <span class="card-title">${done}/${total}</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="milestone-items" style="display:none;">${itemsHtml}</div>`;

      // Toggle expand
      section.querySelector('.card-header').onclick = () => {
        const items = section.querySelector('.milestone-items');
        items.style.display = items.style.display === 'none' ? 'block' : 'none';
      };

      // Checkbox handlers
      section.querySelectorAll('input[type="checkbox"]').forEach(cb => {
        cb.onclick = (e) => {
          e.stopPropagation();
          Storage.toggleMilestone(this.currentBabyId, cb.dataset.id);
          this.showMilestones();
        };
      });

      container.appendChild(section);
    });

    document.getElementById('milestonesBackBtn').onclick = () => this.showDashboard();
  },

  // --- Vaccinations ---
  showVaccinations() {
    this.showScreen('vaccinesScreen');
    const baby = Storage.getBaby(this.currentBabyId);
    if (!baby) return;
    document.getElementById('vaccinesTitle').textContent = `${baby.name}'s Vaccination Schedule`;
    const completed = Storage.getCompletedVaccines(this.currentBabyId);
    const currentAge = ageInMonths(baby.dob);
    const container = document.getElementById('vaccinesList');
    container.innerHTML = '';

    const totalDoses = VACCINES.reduce((s, v) => s + v.doses.length, 0);
    const totalDone = VACCINES.reduce((s, v) => s + v.doses.filter(d => completed.includes(d.id)).length, 0);
    document.getElementById('vaccineProgress').textContent = `${totalDone}/${totalDoses} doses completed`;

    VACCINES.forEach(vax => {
      const done = vax.doses.filter(d => completed.includes(d.id)).length;
      const section = document.createElement('div');
      section.className = 'card';
      let dosesHtml = '';
      vax.doses.forEach(dose => {
        const checked = completed.includes(dose.id);
        const isDue = currentAge >= dose.ageMonths && !checked;
        dosesHtml += `
          <label class="vaccine-dose ${checked ? 'completed' : ''} ${isDue ? 'due' : ''}">
            <input type="checkbox" ${checked ? 'checked' : ''} data-id="${dose.id}">
            <span class="milestone-check"></span>
            <div>
              <span>${dose.dose}</span>
              <span class="vaccine-age">${dose.ageLabel}</span>
            </div>
            ${isDue ? '<span class="badge badge-warn">Due</span>' : ''}
          </label>`;
      });

      section.innerHTML = `
        <div class="card-header">
          <span class="card-title">💉 ${vax.name}</span>
          <span style="color:var(--text-muted);font-size:0.8rem;">${done}/${vax.doses.length}</span>
        </div>
        <div class="vaccine-doses">${dosesHtml}</div>`;

      section.querySelectorAll('input[type="checkbox"]').forEach(cb => {
        cb.onclick = (e) => {
          e.stopPropagation();
          Storage.toggleVaccine(this.currentBabyId, cb.dataset.id);
          this.showVaccinations();
        };
      });

      container.appendChild(section);
    });

    document.getElementById('vaccinesBackBtn').onclick = () => this.showDashboard();
  },

  // --- Export PDF ---
  async exportPDF() {
    const baby = Storage.getBaby(this.currentBabyId);
    if (!baby) return;
    this.showToast('Generating PDF...');

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('p', 'mm', 'a4');
    const w = doc.internal.pageSize.getWidth();
    let y = 15;

    // Title
    doc.setFontSize(20);
    doc.setTextColor(99, 102, 241);
    doc.text(`${baby.name}'s Growth Report`, w / 2, y, { align: 'center' });
    y += 10;

    // Baby info
    doc.setFontSize(11);
    doc.setTextColor(60, 60, 60);
    const currentAge = ageInMonths(baby.dob);
    const predicted = predictAdultHeight(baby.motherHeightIn, baby.fatherHeightIn, baby.sex);
    doc.text(`Sex: ${baby.sex === 'male' ? 'Boy' : 'Girl'}  |  Age: ${formatAge(currentAge)}  |  Race: ${baby.race}`, w / 2, y, { align: 'center' });
    y += 6;
    doc.text(`Predicted Adult Height: ${formatHeight(predicted.low, this.currentUnit)} – ${formatHeight(predicted.high, this.currentUnit)}`, w / 2, y, { align: 'center' });
    y += 6;
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, w / 2, y, { align: 'center' });
    y += 12;

    // Charts
    const addChart = (chartKey, title) => {
      const chart = Charts[chartKey];
      if (chart) {
        if (y > 160) { doc.addPage(); y = 15; }
        doc.setFontSize(13);
        doc.setTextColor(40, 40, 40);
        doc.text(title, 14, y);
        y += 4;
        const imgData = chart.canvas.toDataURL('image/png');
        doc.addImage(imgData, 'PNG', 10, y, w - 20, 70);
        y += 76;
      }
    };

    // Render charts first to capture them
    this.showScreen('chartsScreen');
    const measurements = Storage.getMeasurements(this.currentBabyId);
    const weightData = measurements.map(m => ({ ageMonths: ageInMonths(baby.dob, m.date), value: m.weightKg }));
    const lengthData = measurements.map(m => ({ ageMonths: ageInMonths(baby.dob, m.date), value: m.lengthCm }));

    await new Promise(r => setTimeout(r, 200));
    Charts.createGrowthChart('weightChart', 'weight', baby.sex, weightData, this.currentUnit);
    Charts.createGrowthChart('lengthChart', 'length', baby.sex, lengthData, this.currentUnit);
    Charts.createVelocityChart('weightVelocityChart', 'weight', measurements, baby.dob, this.currentUnit);
    Charts.createVelocityChart('lengthVelocityChart', 'length', measurements, baby.dob, this.currentUnit);
    await new Promise(r => setTimeout(r, 500));

    addChart('weightChart', 'Weight-for-Age Percentile Chart');
    addChart('lengthChart', 'Length-for-Age Percentile Chart');
    addChart('weightVelocityChart', 'Weight Growth Velocity');
    addChart('lengthVelocityChart', 'Length Growth Velocity');

    // Measurement table
    if (measurements.length > 0) {
      if (y > 200) { doc.addPage(); y = 15; }
      doc.setFontSize(13);
      doc.setTextColor(40, 40, 40);
      doc.text('Measurement History', 14, y);
      y += 6;
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text('Date', 14, y); doc.text('Age', 44, y); doc.text('Weight', 74, y);
      doc.text('W %ile', 104, y); doc.text('Length', 130, y); doc.text('L %ile', 160, y);
      y += 1;
      doc.setDrawColor(200); doc.line(14, y, w - 14, y);
      y += 4;
      doc.setTextColor(60, 60, 60);
      measurements.forEach(m => {
        if (y > 275) { doc.addPage(); y = 15; }
        const age = ageInMonths(baby.dob, m.date);
        const wPct = Math.round(estimatePercentile('weight', baby.sex, age, m.weightKg));
        const lPct = Math.round(estimatePercentile('length', baby.sex, age, m.lengthCm));
        doc.text(new Date(m.date).toLocaleDateString(), 14, y);
        doc.text(formatAge(age), 44, y);
        doc.text(formatWeight(m.weightKg, this.currentUnit), 74, y);
        doc.text(`${wPct}th`, 104, y);
        doc.text(formatLength(m.lengthCm, this.currentUnit), 130, y);
        doc.text(`${lPct}th`, 160, y);
        y += 5;
      });
    }

    doc.save(`${baby.name}_Growth_Report.pdf`);
    this.showToast('PDF downloaded! 📄');
    Charts.destroyAll();
    this.showDashboard();
  }
});

// localStorage CRUD for Baby Growth Tracker
// All data stored under 'babyTracker' key as JSON

const STORAGE_KEY = 'babyGrowthTracker';

const Storage = {
  _getData() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { babies: [], settings: { unit: 'imperial', theme: 'dark' } };
    try { return JSON.parse(raw); } catch { return { babies: [], settings: { unit: 'imperial', theme: 'dark' } }; }
  },

  _saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  // --- Settings ---
  getUnit() {
    return this._getData().settings?.unit || 'imperial';
  },

  setUnit(unit) {
    const data = this._getData();
    if (!data.settings) data.settings = {};
    data.settings.unit = unit;
    this._saveData(data);
  },

  getTheme() {
    return this._getData().settings?.theme || 'dark';
  },

  setTheme(theme) {
    const data = this._getData();
    if (!data.settings) data.settings = {};
    data.settings.theme = theme;
    this._saveData(data);
  },

  // --- Babies ---
  getAllBabies() {
    return this._getData().babies || [];
  },

  getBaby(id) {
    return this.getAllBabies().find(b => b.id === id) || null;
  },

  addBaby(baby) {
    const data = this._getData();
    baby.id = generateId();
    baby.measurements = [];
    baby.feedings = [];
    baby.diapers = [];
    baby.completedMilestones = [];
    baby.completedVaccines = [];
    baby.createdAt = new Date().toISOString();
    data.babies.push(baby);
    this._saveData(data);
    return baby;
  },

  updateBaby(id, updates) {
    const data = this._getData();
    const idx = data.babies.findIndex(b => b.id === id);
    if (idx === -1) return null;
    Object.assign(data.babies[idx], updates);
    this._saveData(data);
    return data.babies[idx];
  },

  deleteBaby(id) {
    const data = this._getData();
    data.babies = data.babies.filter(b => b.id !== id);
    this._saveData(data);
  },

  // --- Measurements ---
  addMeasurement(babyId, measurement) {
    const data = this._getData();
    const baby = data.babies.find(b => b.id === babyId);
    if (!baby) return null;
    measurement.id = generateId();
    baby.measurements.push(measurement);
    baby.measurements.sort((a, b) => new Date(a.date) - new Date(b.date));
    this._saveData(data);
    return measurement;
  },

  deleteMeasurement(babyId, measurementId) {
    const data = this._getData();
    const baby = data.babies.find(b => b.id === babyId);
    if (!baby) return;
    baby.measurements = baby.measurements.filter(m => m.id !== measurementId);
    this._saveData(data);
  },

  getMeasurements(babyId) {
    const baby = this.getBaby(babyId);
    return baby ? baby.measurements || [] : [];
  },

  // --- Feedings ---
  addFeeding(babyId, feeding) {
    const data = this._getData();
    const baby = data.babies.find(b => b.id === babyId);
    if (!baby) return null;
    if (!baby.feedings) baby.feedings = [];
    feeding.id = generateId();
    baby.feedings.push(feeding);
    baby.feedings.sort((a, b) => new Date(b.datetime) - new Date(a.datetime));
    this._saveData(data);
    return feeding;
  },

  getFeedings(babyId) {
    const baby = this.getBaby(babyId);
    return baby ? baby.feedings || [] : [];
  },

  deleteFeeding(babyId, feedingId) {
    const data = this._getData();
    const baby = data.babies.find(b => b.id === babyId);
    if (!baby) return;
    baby.feedings = (baby.feedings || []).filter(f => f.id !== feedingId);
    this._saveData(data);
  },

  // --- Diapers ---
  addDiaper(babyId, diaper) {
    const data = this._getData();
    const baby = data.babies.find(b => b.id === babyId);
    if (!baby) return null;
    if (!baby.diapers) baby.diapers = [];
    diaper.id = generateId();
    baby.diapers.push(diaper);
    baby.diapers.sort((a, b) => new Date(b.datetime) - new Date(a.datetime));
    this._saveData(data);
    return diaper;
  },

  getDiapers(babyId) {
    const baby = this.getBaby(babyId);
    return baby ? baby.diapers || [] : [];
  },

  deleteDiaper(babyId, diaperId) {
    const data = this._getData();
    const baby = data.babies.find(b => b.id === babyId);
    if (!baby) return;
    baby.diapers = (baby.diapers || []).filter(d => d.id !== diaperId);
    this._saveData(data);
  },

  // --- Milestones ---
  toggleMilestone(babyId, milestoneId) {
    const data = this._getData();
    const baby = data.babies.find(b => b.id === babyId);
    if (!baby) return;
    if (!baby.completedMilestones) baby.completedMilestones = [];
    const idx = baby.completedMilestones.indexOf(milestoneId);
    if (idx === -1) {
      baby.completedMilestones.push(milestoneId);
    } else {
      baby.completedMilestones.splice(idx, 1);
    }
    this._saveData(data);
  },

  getCompletedMilestones(babyId) {
    const baby = this.getBaby(babyId);
    return baby ? baby.completedMilestones || [] : [];
  },

  // --- Vaccines ---
  toggleVaccine(babyId, vaccineId) {
    const data = this._getData();
    const baby = data.babies.find(b => b.id === babyId);
    if (!baby) return;
    if (!baby.completedVaccines) baby.completedVaccines = [];
    const idx = baby.completedVaccines.indexOf(vaccineId);
    if (idx === -1) {
      baby.completedVaccines.push(vaccineId);
    } else {
      baby.completedVaccines.splice(idx, 1);
    }
    this._saveData(data);
  },

  getCompletedVaccines(babyId) {
    const baby = this.getBaby(babyId);
    return baby ? baby.completedVaccines || [] : [];
  },

  // Check if any data exists
  hasData() {
    return this.getAllBabies().length > 0;
  }
};

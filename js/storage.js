// localStorage CRUD for Baby Growth Tracker
// All data stored under 'babyTracker' key as JSON

const STORAGE_KEY = 'babyGrowthTracker';

const Storage = {
  _getData() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { babies: [], settings: { unit: 'imperial' } };
    try { return JSON.parse(raw); } catch { return { babies: [], settings: { unit: 'imperial' } }; }
  },

  _saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  // Settings
  getUnit() {
    return this._getData().settings?.unit || 'imperial';
  },

  setUnit(unit) {
    const data = this._getData();
    if (!data.settings) data.settings = {};
    data.settings.unit = unit;
    this._saveData(data);
  },

  // Babies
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

  // Measurements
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

  // Check if any data exists
  hasData() {
    return this.getAllBabies().length > 0;
  }
};

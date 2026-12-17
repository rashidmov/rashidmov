/* Хранилище: всё лежит в localStorage этого браузера */
const Store = {
  KEY: 'rfw_v1',
  data: { tasks: [], budget: [], guests: [], settings: { weddingDate: '' } },
  normalize(d) {
    d = d || {};
    return {
      tasks: Array.isArray(d.tasks) ? d.tasks : [],
      budget: Array.isArray(d.budget) ? d.budget : [],
      guests: Array.isArray(d.guests) ? d.guests : [],
      settings: Object.assign({ weddingDate: '' }, d.settings || {})
    };
  },
  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (raw) this.data = this.normalize(JSON.parse(raw));
    } catch (e) { console.error('Не удалось прочитать данные', e); }
  },
  save() {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); }
    catch (e) { alert('Не удалось сохранить данные в браузере: ' + e.message + '\nСделайте резервную копию во вкладке «Данные».'); }
  },
  id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); },
  replaceAll(d) { this.data = this.normalize(d); this.save(); }
};
Store.load();

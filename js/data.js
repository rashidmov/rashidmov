Views.data = {
  render(el) {
    const d = Store.data;
    el.innerHTML = `
      <div class="page-head"><h2>Данные и резервные копии</h2></div>
      <div class="notice">🔒 <b>Все данные хранятся только в этом браузере на этом устройстве.</b> Они не отправляются на сервер и не синхронизируются сами.
        Если очистить данные браузера или открыть сайт на другом устройстве — списки будут пустыми. Регулярно сохраняйте копию и переносите её между телефонами и компьютерами через файл.</div>
      <div class="grid cols-2">
        <div class="card">
          <h3>Сохранить копию</h3>
          <p class="small muted">Один JSON-файл: задачи (${d.tasks.length}), бюджет (${d.budget.length}), гости (${d.guests.length}) и настройки.</p>
          <button class="primary" id="exp">⬇ Скачать резервную копию</button>
        </div>
        <div class="card">
          <h3>Загрузить копию</h3>
          <p class="small muted">Файл полностью <b>заменит</b> текущие данные в этом браузере.</p>
          <button id="imp">⬆ Выбрать файл</button>
          <input type="file" id="file" accept=".json,application/json" hidden>
        </div>
        <div class="card">
          <h3>Демо-данные</h3>
          <p class="small muted">Вымышленные примеры, чтобы посмотреть, как всё выглядит. Заменят текущие данные.</p>
          <button id="demo">Загрузить пример</button>
        </div>
        <div class="card">
          <h3>Очистить всё</h3>
          <p class="small muted">Удалит все данные из этого браузера. Сначала сделайте копию!</p>
          <button class="danger" id="wipe">Удалить все данные</button>
        </div>
      </div>`;
    el.querySelector('#exp').onclick = () => {
      const payload = { app: 'rashid-fidan-weddings', version: 1, exportedAt: new Date().toISOString(), data: Store.data };
      U.download('wedding-backup-' + U.today() + '.json', JSON.stringify(payload, null, 2), 'application/json');
      U.toast('Копия сохранена');
    };
    const file = el.querySelector('#file');
    el.querySelector('#imp').onclick = () => file.click();
    file.onchange = async () => {
      if (!file.files[0]) return;
      try {
        const p = JSON.parse(await U.readFile(file.files[0]));
        const data = p && p.data ? p.data : p;
        if (!data || typeof data !== 'object' || !(Array.isArray(data.tasks) || Array.isArray(data.budget) || Array.isArray(data.guests))) throw new Error('Это не файл копии планировщика.');
        const n = Store.normalize(data);
        if (!confirm(`Заменить текущие данные?\nВ файле: задач ${n.tasks.length}, статей бюджета ${n.budget.length}, гостей ${n.guests.length}.`)) return;
        Store.replaceAll(n); this.render(el); U.toast('Данные загружены');
      } catch (e) { alert('Не удалось загрузить файл: ' + e.message); }
      file.value = '';
    };
    el.querySelector('#demo').onclick = () => {
      if (!confirm('Заменить текущие данные демо-примером?')) return;
      Store.replaceAll(this.demo()); this.render(el); U.toast('Демо загружено');
    };
    el.querySelector('#wipe').onclick = () => {
      if (!confirm('Точно удалить ВСЕ данные из этого браузера?')) return;
      Store.replaceAll({}); this.render(el); U.toast('Данные удалены');
    };
  },
  demo() {
    const t = (title, due, assignee, status, category) => ({ id: Store.id(), title, due, assignee, status, category, notes: '' });
    const y = new Date().getFullYear() + 1;
    return {
      settings: { weddingDate: y + '-06-20' },
      tasks: [t('Выбрать площадку', y + '-01-15', 'Жених', 'done', 'Площадка'), t('Заказать торт', y + '-04-01', 'Невеста', 'doing', 'Еда и напитки'), t('Разослать приглашения', y + '-05-01', 'Оба', 'todo', 'Гости')],
      budget: [
        { id: Store.id(), name: 'Аренда площадки', category: 'Площадка', planned: 150000, actual: 160000, paid: 80000, notes: '' },
        { id: Store.id(), name: 'Фотограф', category: 'Фото и видео', planned: 60000, actual: '', paid: 0, notes: '' }
      ],
      guests: Array.from({ length: 8 }, (_, i) => ({ id: Store.id(), name: 'Тестовый Гость ' + (i + 1), group: 'Семья ' + (1 + (i % 3)), phone: '', email: '', rsvp: ['yes', 'unknown', 'no', 'maybe'][i % 4], diet: i === 2 ? 'Без глютена' : '', notes: '' }))
    };
  }
};

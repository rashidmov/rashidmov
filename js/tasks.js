Views.tasks = {
  STATUS: { todo: ['Не начато', 'gray'], doing: ['В работе', 'warn'], done: ['Готово', 'ok'] },
  CATS: ['Организация', 'Площадка', 'Гости', 'Наряды', 'Декор', 'Фото и видео', 'Музыка', 'Еда и напитки', 'Прочее'],
  filter: { q: '', status: '', cat: '', who: '' },

  render(el) {
    const d = Store.data, f = this.filter;
    const cats = [...new Set([...this.CATS, ...d.tasks.map(t => t.category).filter(Boolean)])];
    const people = [...new Set(d.tasks.map(t => t.assignee).filter(Boolean))];
    el.innerHTML = `
      <div class="page-head"><h2>Задачи</h2><button class="primary" id="add">+ Новая задача</button></div>
      <div class="toolbar">
        <input type="search" id="q" placeholder="Поиск…" value="${U.esc(f.q)}">
        <select id="fs"><option value="">Все статусы</option>${Object.entries(this.STATUS).map(([k, v]) => `<option value="${k}"${f.status === k ? ' selected' : ''}>${v[0]}</option>`).join('')}</select>
        <select id="fc"><option value="">Все категории</option>${cats.map(c => `<option${f.cat === c ? ' selected' : ''}>${U.esc(c)}</option>`).join('')}</select>
        <select id="fw"><option value="">Все исполнители</option>${people.map(c => `<option${f.who === c ? ' selected' : ''}>${U.esc(c)}</option>`).join('')}</select>
      </div>
      <div id="list"></div>`;
    el.querySelector('#add').onclick = () => this.edit(el, null, cats, people);
    const bind = (id, key) => el.querySelector(id).oninput = e => { f[key] = e.target.value; this.list(el, cats, people); };
    bind('#q', 'q'); bind('#fs', 'status'); bind('#fc', 'cat'); bind('#fw', 'who');
    this.list(el, cats, people);
  },

  list(el, cats, people) {
    const d = Store.data, f = this.filter, today = U.today();
    const q = f.q.toLowerCase();
    const rows = d.tasks.filter(t =>
      (!f.status || t.status === f.status) && (!f.cat || t.category === f.cat) && (!f.who || t.assignee === f.who) &&
      (!q || (t.title + ' ' + (t.notes || '') + ' ' + (t.assignee || '')).toLowerCase().includes(q)))
      .sort((a, b) => (a.status === 'done') - (b.status === 'done') || (a.due || '9999').localeCompare(b.due || '9999'));
    const box = el.querySelector('#list');
    if (!rows.length) {
      box.innerHTML = `<div class="card empty"><div class="ico">📝</div>${d.tasks.length ? 'Ничего не найдено' : 'Задач пока нет. Добавьте первую!'}</div>`;
      return;
    }
    box.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th></th><th>Задача</th><th>Срок</th><th class="hide-m">Кто</th><th class="hide-m">Категория</th><th>Статус</th><th></th></tr></thead>
      <tbody>${rows.map(t => {
        const st = this.STATUS[t.status] || this.STATUS.todo;
        const late = t.status !== 'done' && t.due && t.due < today;
        return `<tr class="${t.status === 'done' ? 'done-row' : ''}">
          <td class="nostrike"><input type="checkbox" data-done="${t.id}" ${t.status === 'done' ? 'checked' : ''} aria-label="Готово"></td>
          <td>${U.esc(t.title)}${t.notes ? `<div class="small muted">${U.esc(t.notes)}</div>` : ''}</td>
          <td class="nostrike" style="${late ? 'color:var(--bad);font-weight:600' : ''}">${U.date(t.due)}${late ? ' ⚠' : ''}</td>
          <td class="hide-m">${U.esc(t.assignee || '—')}</td>
          <td class="hide-m">${U.esc(t.category || '—')}</td>
          <td class="nostrike"><span class="badge ${st[1]}">${st[0]}</span></td>
          <td class="row-actions nostrike"><button class="ghost" data-edit="${t.id}" title="Изменить">✏️</button><button class="ghost" data-del="${t.id}" title="Удалить">🗑</button></td>
        </tr>`; }).join('')}</tbody></table></div>`;
    box.querySelectorAll('[data-done]').forEach(c => c.onchange = () => {
      const t = d.tasks.find(x => x.id === c.dataset.done); t.status = c.checked ? 'done' : 'todo'; Store.save(); this.list(el, cats, people);
    });
    box.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => this.edit(el, d.tasks.find(x => x.id === b.dataset.edit), cats, people));
    box.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      if (confirm('Удалить задачу?')) { d.tasks = d.tasks.filter(x => x.id !== b.dataset.del); Store.save(); this.render(el); }
    });
  },

  edit(el, task, cats, people) {
    const d = Store.data;
    U.form(task ? 'Изменить задачу' : 'Новая задача', [
      { name: 'title', label: 'Что нужно сделать', required: true },
      { name: 'due', label: 'Срок', type: 'date', half: true },
      { name: 'status', label: 'Статус', type: 'select', half: true, options: Object.entries(this.STATUS).map(([k, v]) => [k, v[0]]) },
      { name: 'assignee', label: 'Кто отвечает', list: people, half: true },
      { name: 'category', label: 'Категория', list: cats, half: true },
      { name: 'notes', label: 'Заметки', type: 'textarea' }
    ], task || { status: 'todo' }, v => {
      if (task) Object.assign(task, v); else d.tasks.push(Object.assign({ id: Store.id() }, v));
      Store.save(); this.render(el);
    });
  }
};

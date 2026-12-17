Views.guests = {
  RSVP: { unknown: ['Не отвечал(а)', 'gray'], yes: ['Придёт', 'ok'], maybe: ['Думает', 'warn'], no: ['Не придёт', 'bad'] },
  filter: { q: '', rsvp: '', group: '', diet: '' },
  limit: 100,
  HEAD: ['Имя', 'Семья/группа', 'Телефон', 'Email', 'Ответ', 'Диета', 'Заметки'],
  ALIAS: {
    name: ['имя', 'фио', 'гость', 'name', 'guest'],
    group: ['семья/группа', 'семья', 'группа', 'group', 'family'],
    phone: ['телефон', 'тел', 'phone'],
    email: ['email', 'e-mail', 'почта'],
    rsvp: ['ответ', 'статус', 'rsvp', 'status'],
    diet: ['диета', 'питание', 'diet'],
    notes: ['заметки', 'примечание', 'комментарий', 'notes']
  },

  rsvpFromText(t) {
    t = String(t || '').trim().toLowerCase();
    if (['yes', 'да', 'придёт', 'придет', 'придут', 'будет', 'подтвердил', 'подтвердила'].includes(t)) return 'yes';
    if (['no', 'нет', 'не придёт', 'не придет', 'не придут', 'отказ'].includes(t)) return 'no';
    if (['maybe', 'думает', 'возможно', 'под вопросом'].includes(t)) return 'maybe';
    return 'unknown';
  },

  render(el) {
    const d = Store.data, f = this.filter;
    const groups = [...new Set(d.guests.map(g => g.group).filter(Boolean))].sort();
    const cnt = k => d.guests.filter(g => (g.rsvp || 'unknown') === k).length;
    el.innerHTML = `
      <div class="page-head"><h2>Гости <span class="muted small">(${d.guests.length})</span></h2>
        <div class="toolbar" style="margin:0">
          <button id="imp">⬆ Импорт CSV</button><button id="exp">⬇ Экспорт CSV</button>
          <button class="primary" id="add">+ Гость</button>
          <input type="file" id="file" accept=".csv,text/csv,.txt" hidden>
        </div>
      </div>
      <div class="grid cols-3" style="margin-bottom:14px">
        <div class="card"><div class="muted small">Придут</div><div class="stat-num">${cnt('yes')}</div></div>
        <div class="card"><div class="muted small">Ждём ответа / думают</div><div class="stat-num">${cnt('unknown') + cnt('maybe')}</div></div>
        <div class="card"><div class="muted small">Не придут</div><div class="stat-num">${cnt('no')}</div></div>
      </div>
      <div class="toolbar">
        <input type="search" id="q" placeholder="Поиск по имени, телефону, заметкам…" value="${U.esc(f.q)}">
        <select id="fr"><option value="">Все ответы</option>${Object.entries(this.RSVP).map(([k, v]) => `<option value="${k}"${f.rsvp === k ? ' selected' : ''}>${v[0]}</option>`).join('')}</select>
        <select id="fg"><option value="">Все группы</option>${groups.map(c => `<option${f.group === c ? ' selected' : ''}>${U.esc(c)}</option>`).join('')}</select>
        <select id="fd"><option value="">Любая диета</option><option value="yes"${f.diet === 'yes' ? ' selected' : ''}>Есть особенности</option></select>
      </div>
      <div id="list"></div>
      <p class="small muted">CSV: первая строка — заголовки (${this.HEAD.join('; ')}). Разделитель «;» или «,». Подходит для Excel и Google Таблиц.</p>`;
    el.querySelector('#add').onclick = () => this.edit(el, null, groups);
    el.querySelector('#exp').onclick = () => this.exportCSV();
    const file = el.querySelector('#file');
    el.querySelector('#imp').onclick = () => file.click();
    file.onchange = async () => { if (file.files[0]) { await this.importCSV(file.files[0], el); file.value = ''; } };
    const bind = (id, key) => el.querySelector(id).oninput = e => { f[key] = e.target.value; this.limit = 100; this.list(el, groups); };
    bind('#q', 'q'); bind('#fr', 'rsvp'); bind('#fg', 'group'); bind('#fd', 'diet');
    this.list(el, groups);
  },

  filtered() {
    const f = this.filter, q = f.q.toLowerCase();
    return Store.data.guests.filter(g =>
      (!f.rsvp || (g.rsvp || 'unknown') === f.rsvp) && (!f.group || g.group === f.group) && (!f.diet || g.diet) &&
      (!q || [g.name, g.group, g.phone, g.email, g.diet, g.notes].join(' ').toLowerCase().includes(q)))
      .sort((a, b) => (a.group || '').localeCompare(b.group || '', 'ru') || (a.name || '').localeCompare(b.name || '', 'ru'));
  },

  list(el, groups) {
    const d = Store.data, box = el.querySelector('#list');
    const all = this.filtered(), rows = all.slice(0, this.limit);
    if (!all.length) {
      box.innerHTML = `<div class="card empty"><div class="ico">💌</div>${d.guests.length ? 'Ничего не найдено' : 'Список гостей пуст. Добавьте гостя или импортируйте CSV.'}</div>`;
      return;
    }
    box.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th>Имя</th><th class="hide-m">Семья / группа</th><th class="hide-m">Контакты</th><th>Ответ</th><th class="hide-m">Диета</th><th></th></tr></thead>
      <tbody>${rows.map(g => {
        const r = this.RSVP[g.rsvp] || this.RSVP.unknown;
        return `<tr>
          <td>${U.esc(g.name)}${g.notes ? `<div class="small muted">${U.esc(g.notes)}</div>` : ''}</td>
          <td class="hide-m">${U.esc(g.group || '—')}</td>
          <td class="hide-m small">${U.esc(g.phone || '')}${g.phone && g.email ? '<br>' : ''}${U.esc(g.email || '')}${!g.phone && !g.email ? '—' : ''}</td>
          <td><span class="badge ${r[1]}">${r[0]}</span></td>
          <td class="hide-m small">${U.esc(g.diet || '—')}</td>
          <td class="row-actions"><button class="ghost" data-edit="${g.id}" title="Изменить">✏️</button><button class="ghost" data-del="${g.id}" title="Удалить">🗑</button></td>
        </tr>`; }).join('')}</tbody></table></div>
      <p class="small muted">Показано ${rows.length} из ${all.length}${all.length > rows.length ? ' · <button id="more">Показать ещё 100</button>' : ''}</p>`;
    const more = box.querySelector('#more');
    if (more) more.onclick = () => { this.limit += 100; this.list(el, groups); };
    box.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => this.edit(el, d.guests.find(x => x.id === b.dataset.edit), groups));
    box.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      if (confirm('Удалить гостя?')) { d.guests = d.guests.filter(x => x.id !== b.dataset.del); Store.save(); this.render(el); }
    });
  },

  edit(el, g, groups) {
    const d = Store.data;
    U.form(g ? 'Изменить гостя' : 'Новый гость', [
      { name: 'name', label: 'Имя', required: true },
      { name: 'group', label: 'Семья / группа', list: groups },
      { name: 'phone', label: 'Телефон', type: 'tel', half: true },
      { name: 'email', label: 'Email', type: 'email', half: true },
      { name: 'rsvp', label: 'Ответ', type: 'select', options: Object.entries(this.RSVP).map(([k, v]) => [k, v[0]]) },
      { name: 'diet', label: 'Диета / аллергии' },
      { name: 'notes', label: 'Заметки', type: 'textarea' }
    ], g || { rsvp: 'unknown' }, v => {
      if (g) Object.assign(g, v); else d.guests.push(Object.assign({ id: Store.id() }, v));
      Store.save(); this.render(el);
    });
  },

  exportCSV() {
    const rows = [this.HEAD].concat(Store.data.guests.map(g => [g.name, g.group, g.phone, g.email, (this.RSVP[g.rsvp] || this.RSVP.unknown)[0], g.diet, g.notes]));
    U.download('guests-' + U.today() + '.csv', U.toCSV(rows), 'text/csv;charset=utf-8');
    U.toast('Список гостей сохранён');
  },

  async importCSV(file, el) {
    let rows;
    try { rows = U.parseCSV(await U.readFile(file)); } catch (e) { alert('Не удалось прочитать файл'); return; }
    if (rows.length < 2) { alert('В файле нет данных: нужна строка заголовков и хотя бы один гость.'); return; }
    const head = rows[0].map(h => h.trim().toLowerCase());
    const idx = {};
    Object.entries(this.ALIAS).forEach(([k, al]) => { idx[k] = head.findIndex(h => al.includes(h)); });
    if (idx.name < 0) { alert('Не найден столбец «Имя». Первая строка должна быть заголовками: ' + this.HEAD.join('; ')); return; }
    const get = (r, k) => idx[k] >= 0 && r[idx[k]] != null ? String(r[idx[k]]).trim() : '';
    const imported = rows.slice(1).map(r => ({
      id: Store.id(), name: get(r, 'name'), group: get(r, 'group'), phone: get(r, 'phone'), email: get(r, 'email'),
      rsvp: this.rsvpFromText(get(r, 'rsvp')), diet: get(r, 'diet'), notes: get(r, 'notes')
    })).filter(g => g.name);
    if (!imported.length) { alert('Не найдено ни одного гостя с именем.'); return; }
    const d = Store.data;
    const key = g => (g.name + '|' + g.phone).toLowerCase();
    const have = new Set(d.guests.map(key));
    const fresh = imported.filter(g => !have.has(key(g)));
    const skipped = imported.length - fresh.length;
    if (!confirm(`Добавить гостей: ${fresh.length}${skipped ? ` (пропущено повторов: ${skipped})` : ''}?`)) return;
    d.guests.push(...fresh);
    Store.save(); this.render(el);
    U.toast('Импортировано: ' + fresh.length);
  }
};

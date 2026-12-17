Views.budget = {
  CATS: ['Площадка', 'Кейтеринг', 'Наряды и образ', 'Декор и цветы', 'Фото и видео', 'Музыка и ведущий', 'Кольца и подарки', 'Транспорт', 'Приглашения', 'Прочее'],

  render(el) {
    const d = Store.data;
    const cats = [...new Set([...this.CATS, ...d.budget.map(b => b.category).filter(Boolean)])];
    // Расход = фактическая сумма, а если её нет — плановая
    const cost = b => (b.actual !== '' && b.actual != null) ? U.num(b.actual) : U.num(b.planned);
    const tot = { planned: 0, cost: 0, paid: 0 };
    const byCat = {};
    d.budget.forEach(b => {
      const c = b.category || 'Без категории';
      byCat[c] = byCat[c] || { planned: 0, actual: 0, cost: 0, paid: 0 };
      byCat[c].planned += U.num(b.planned); byCat[c].actual += U.num(b.actual); byCat[c].cost += cost(b); byCat[c].paid += U.num(b.paid);
      tot.planned += U.num(b.planned); tot.cost += cost(b); tot.paid += U.num(b.paid);
    });
    const rest = tot.cost - tot.paid;
    const diff = tot.cost - tot.planned;

    el.innerHTML = `
      <div class="page-head"><h2>Бюджет</h2><button class="primary" id="add">+ Новая статья</button></div>
      <div class="grid cols-3" style="margin-bottom:16px">
        <div class="card"><div class="muted small">Запланировано</div><div class="stat-num">${U.money(tot.planned)}</div></div>
        <div class="card"><div class="muted small">Фактически (где нет факта — по плану)</div><div class="stat-num">${U.money(tot.cost)}</div>
          <div class="small" style="color:${diff > 0 ? 'var(--bad)' : 'var(--ok)'}">${diff > 0 ? 'выше плана на ' + U.money(diff) : diff < 0 ? 'ниже плана на ' + U.money(-diff) : 'по плану'}</div></div>
        <div class="card"><div class="muted small">Оплачено / осталось оплатить</div><div class="stat-num">${U.money(tot.paid)}</div><div class="small muted">осталось: ${U.money(rest)}</div></div>
      </div>
      ${d.budget.length ? `
      <h3>Статьи расходов</h3>
      <div class="table-wrap" style="margin-bottom:22px"><table>
        <thead><tr><th>Статья</th><th class="hide-m">Категория</th><th class="num">План</th><th class="num">Факт</th><th class="num">Оплачено</th><th class="num">Остаток</th><th></th></tr></thead>
        <tbody>${d.budget.map(b => `<tr>
          <td>${U.esc(b.name)}${b.notes ? `<div class="small muted">${U.esc(b.notes)}</div>` : ''}</td>
          <td class="hide-m">${U.esc(b.category || '—')}</td>
          <td class="num">${U.money(U.num(b.planned))}</td>
          <td class="num">${b.actual === '' || b.actual == null ? '—' : U.money(U.num(b.actual))}</td>
          <td class="num">${U.money(U.num(b.paid))}</td>
          <td class="num" style="${cost(b) - U.num(b.paid) > 0 ? '' : 'color:var(--ok)'}">${U.money(cost(b) - U.num(b.paid))}</td>
          <td class="row-actions"><button class="ghost" data-edit="${b.id}" title="Изменить">✏️</button><button class="ghost" data-del="${b.id}" title="Удалить">🗑</button></td>
        </tr>`).join('')}</tbody>
        <tfoot><tr><td colspan="2">Итого</td><td class="num">${U.money(tot.planned)}</td><td class="num">${U.money(tot.cost)}</td><td class="num">${U.money(tot.paid)}</td><td class="num">${U.money(rest)}</td><td></td></tr></tfoot>
      </table></div>
      <h3>Итоги по категориям</h3>
      <div class="table-wrap"><table>
        <thead><tr><th>Категория</th><th class="num">План</th><th class="num">Факт</th><th class="num">Оплачено</th><th class="num">Остаток</th></tr></thead>
        <tbody>${Object.entries(byCat).sort((a, b) => b[1].cost - a[1].cost).map(([c, v]) => `<tr>
          <td>${U.esc(c)}</td><td class="num">${U.money(v.planned)}</td><td class="num">${U.money(v.cost)}</td><td class="num">${U.money(v.paid)}</td><td class="num">${U.money(v.cost - v.paid)}</td></tr>`).join('')}</tbody>
      </table></div>`
      : '<div class="card empty"><div class="ico">💰</div>Статей расходов пока нет. Добавьте первую!</div>'}`;

    el.querySelector('#add').onclick = () => this.edit(el, null, cats);
    el.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => this.edit(el, d.budget.find(x => x.id === b.dataset.edit), cats));
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      if (confirm('Удалить статью расходов?')) { d.budget = d.budget.filter(x => x.id !== b.dataset.del); Store.save(); this.render(el); }
    });
  },

  edit(el, item, cats) {
    const d = Store.data;
    U.form(item ? 'Изменить статью' : 'Новая статья расходов', [
      { name: 'name', label: 'Название', required: true },
      { name: 'category', label: 'Категория', list: cats },
      { name: 'planned', label: 'План, ₽', type: 'number', half: true },
      { name: 'actual', label: 'Факт, ₽ (если известен)', type: 'number', half: true },
      { name: 'paid', label: 'Уже оплачено, ₽', type: 'number' },
      { name: 'notes', label: 'Заметки', type: 'textarea' }
    ], item, v => {
      if (item) Object.assign(item, v); else d.budget.push(Object.assign({ id: Store.id() }, v));
      Store.save(); this.render(el);
    });
  }
};

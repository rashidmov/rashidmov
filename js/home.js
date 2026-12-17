Views.home = {
  render(el) {
    const d = Store.data;
    const done = d.tasks.filter(t => t.status === 'done').length;
    const overdue = d.tasks.filter(t => t.status !== 'done' && t.due && t.due < U.today()).length;
    const planned = d.budget.reduce((s, b) => s + U.num(b.planned), 0);
    const actual = d.budget.reduce((s, b) => s + U.num(b.actual), 0);
    const paid = d.budget.reduce((s, b) => s + U.num(b.paid), 0);
    const yes = d.guests.filter(g => g.rsvp === 'yes').length;
    const pending = d.guests.filter(g => !g.rsvp || g.rsvp === 'unknown' || g.rsvp === 'maybe').length;
    const pct = d.tasks.length ? Math.round(done / d.tasks.length * 100) : 0;

    let countdown = '<div class="muted">Укажите дату свадьбы, чтобы увидеть обратный отсчёт</div>';
    if (d.settings.weddingDate) {
      const days = Math.ceil((new Date(d.settings.weddingDate + 'T00:00:00') - new Date(U.today() + 'T00:00:00')) / 86400000);
      countdown = days > 0 ? `<div class="big">${days}</div><div>дней до свадьбы · ${U.date(d.settings.weddingDate)}</div>`
        : days === 0 ? '<div class="big">Сегодня!</div><div>Самый счастливый день 💞</div>'
        : `<div>Свадьба была ${U.date(d.settings.weddingDate)}</div>`;
    }
    el.innerHTML = `
      <div class="hero">
        <h1>Rashid Fidan Weddings</h1>
        ${countdown}
        <p><button id="setDate">${d.settings.weddingDate ? 'Изменить дату' : 'Указать дату свадьбы'}</button></p>
      </div>
      <div class="grid cols-3">
        <a class="card" href="#/tasks" style="text-decoration:none;color:inherit">
          <h3>Задачи</h3>
          <div class="stat-num">${done} / ${d.tasks.length}</div>
          <div class="bar"><i style="width:${pct}%"></i></div>
          <p class="small muted">выполнено ${pct}%${overdue ? ` · <span style="color:var(--bad)">просрочено: ${overdue}</span>` : ''}</p>
        </a>
        <a class="card" href="#/budget" style="text-decoration:none;color:inherit">
          <h3>Бюджет</h3>
          <div class="stat-num">${U.money(actual || planned)}</div>
          <p class="small muted">план ${U.money(planned)} · оплачено ${U.money(paid)}</p>
        </a>
        <a class="card" href="#/guests" style="text-decoration:none;color:inherit">
          <h3>Гости</h3>
          <div class="stat-num">${d.guests.length}</div>
          <p class="small muted">придут: ${yes} · ждём ответа: ${pending}</p>
        </a>
      </div>`;
    el.querySelector('#setDate').onclick = () => U.form('Дата свадьбы', [{ name: 'weddingDate', label: 'Дата', type: 'date' }], d.settings, v => {
      d.settings.weddingDate = v.weddingDate; Store.save(); this.render(el);
    });
  }
};

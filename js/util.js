const Views = {};
/* Общие помощники */
const U = {
  esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  },
  num(v) {
    const n = parseFloat(String(v == null ? '' : v).replace(/\s/g, '').replace(',', '.'));
    return isFinite(n) ? n : 0;
  },
  money(n) {
    return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(Math.round(n || 0)) + ' ₽';
  },
  date(s) {
    if (!s) return '—';
    const d = new Date(s + 'T00:00:00');
    return isNaN(d) ? s : d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
  },
  today() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  },
  toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2800);
  },
  download(filename, text, mime) {
    const blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  readFile(file) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result));
      r.onerror = () => rej(r.error);
      r.readAsText(file, 'utf-8');
    });
  },
  /* Универсальная форма в окне.
     fields: [{name,label,type:'text|number|date|select|textarea',options:[[value,label]],list:[...],required,half}] */
  form(title, fields, values, onSave) {
    values = values || {};
    const dlg = document.createElement('dialog');
    const inputs = fields.map(f => {
      const v = values[f.name] == null ? '' : values[f.name];
      let el;
      if (f.type === 'select') {
        el = `<select name="${f.name}">${f.options.map(o => `<option value="${U.esc(o[0])}"${String(o[0]) === String(v) ? ' selected' : ''}>${U.esc(o[1])}</option>`).join('')}</select>`;
      } else if (f.type === 'textarea') {
        el = `<textarea name="${f.name}">${U.esc(v)}</textarea>`;
      } else {
        const listAttr = f.list ? ` list="dl-${f.name}"` : '';
        el = `<input name="${f.name}" type="${f.type || 'text'}" value="${U.esc(v)}"${f.required ? ' required' : ''}${f.type === 'number' ? ' step="any" min="0"' : ''}${listAttr}>` +
          (f.list ? `<datalist id="dl-${f.name}">${f.list.map(x => `<option value="${U.esc(x)}">`).join('')}</datalist>` : '');
      }
      return { half: f.half, html: `<label>${U.esc(f.label)}${el}</label>` };
    });
    let body = '';
    for (let i = 0; i < inputs.length; i++) {
      if (inputs[i].half && inputs[i + 1] && inputs[i + 1].half) {
        body += `<div class="dlg-row">${inputs[i].html}${inputs[i + 1].html}</div>`;
        i++;
      } else body += inputs[i].html;
    }
    dlg.innerHTML = `<form method="dialog"><h3>${U.esc(title)}</h3>${body}
      <div class="dlg-actions"><button type="button" data-cancel>Отмена</button><button class="primary" type="submit">Сохранить</button></div></form>`;
    document.body.appendChild(dlg);
    const close = () => { dlg.close(); dlg.remove(); };
    dlg.querySelector('[data-cancel]').onclick = close;
    dlg.addEventListener('cancel', () => dlg.remove());
    dlg.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const out = {};
      fields.forEach(f => { out[f.name] = dlg.querySelector(`[name="${f.name}"]`).value.trim(); });
      onSave(out);
      close();
    };
    dlg.showModal();
    const first = dlg.querySelector('input, select, textarea');
    if (first) first.focus();
  }
};

/* Разбор CSV (запятая или точка с запятой, кавычки) */
U.parseCSV = function (text) {
  text = text.replace(/^\uFEFF/, '');
  const firstLine = text.split(/\r?\n/)[0] || '';
  const delim = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : (firstLine.includes('\t') ? '\t' : ',');
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === delim) { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c === '\r') { /* пропуск */ }
    else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(x => String(x).trim() !== ''));
};
U.toCSV = function (rows) {
  const esc = v => {
    v = String(v == null ? '' : v);
    // защита от формул в Excel
    if (/^[=+\-@]/.test(v) && !/^[+\-][\d\s()\-]+$/.test(v)) v = "'" + v;
    return /[",;\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  };
  return '\uFEFF' + rows.map(r => r.map(esc).join(';')).join('\r\n');
};

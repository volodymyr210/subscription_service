const out = document.getElementById('output');
const plansList = document.getElementById('plansList');
const subsList = document.getElementById('subsList');
const planSelect = document.getElementById('planSelect');

function show(obj) {
  out.textContent = JSON.stringify(obj, null, 2);
}

async function api(path, opts = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw { status: res.status, data };
  return data;
}

function badgeStatus(status) {
  const cls = status === 'active' ? 'ok'
    : status === 'trialing' ? 'warn'
    : (status === 'expired' || status === 'canceled') ? 'danger'
    : '';
  return `<span class="badge ${cls}">${status}</span>`;
}

async function refreshPlans() {
  const plans = await api('/api/plans');
  plansList.innerHTML = '';
  planSelect.innerHTML = '';

  if (plans.length === 0) {
    plansList.innerHTML = `<div class="muted">Планів ще немає. Створи план зліва.</div>`;
    planSelect.innerHTML = `<option value="" disabled selected>Немає планів</option>`;
    return;
  }

  for (const p of plans) {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = `${p.name} (${p.priceCents} ${p.currency}/${p.period}, trial ${p.trialDays}d)`;
    planSelect.appendChild(opt);

    const el = document.createElement('div');
    el.className = 'item';
    el.innerHTML = `
      <div>
        <div><b>${p.name}</b> <span class="badge">${p.period}</span></div>
        <div class="meta">ID: ${p.id}</div>
        <div class="meta">Price: ${p.priceCents} ${p.currency} • Trial: ${p.trialDays} days</div>
      </div>
      <button class="btn ghost" data-del="${p.id}">Delete</button>
    `;
    plansList.appendChild(el);
  }

  plansList.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        const id = btn.getAttribute('data-del');
        const r = await fetch(`/api/plans/${id}`, { method: 'DELETE' });
        show(await r.json());
        await refreshPlans();
      } catch (e) {
        show(e);
      }
    });
  });
}

async function refreshSubs() {
  const subs = await api('/api/subscriptions');
  subsList.innerHTML = '';

  if (subs.length === 0) {
    subsList.innerHTML = `<div class="muted">Підписок ще немає. Створи підписку справа.</div>`;
    return;
  }

  for (const s of subs) {
    const el = document.createElement('div');
    el.className = 'item';
    el.innerHTML = `
      <div>
        <div><b>${s.userId}</b> ${badgeStatus(s.status)}</div>
        <div class="meta">Sub ID: ${s.id}</div>
        <div class="meta">Plan ID: ${s.planId}</div>
        <div class="meta">Trial ends: ${s.trialEndsAt ?? '-'}</div>
        <div class="meta">Period ends: ${s.currentPeriodEndsAt}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;min-width:140px">
        <button class="btn ghost" data-cancel="${s.id}">Cancel</button>
      </div>
    `;
    subsList.appendChild(el);
  }

  subsList.querySelectorAll('[data-cancel]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        const id = btn.getAttribute('data-cancel');
        const data = await api(`/api/subscriptions/${id}/cancel`, { method: 'POST' });
        show(data);
        await refreshSubs();
      } catch (e) {
        show(e);
      }
    });
  });
}

document.getElementById('planForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const dto = Object.fromEntries(fd.entries());
  dto.priceCents = Number(dto.priceCents);
  dto.trialDays = Number(dto.trialDays || 0);

  try {
    const created = await api('/api/plans', { method: 'POST', body: JSON.stringify(dto) });
    show(created);
    await refreshPlans();
  } catch (err) {
    show(err);
  }
});

document.getElementById('subForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const dto = Object.fromEntries(fd.entries());

  try {
    const created = await api('/api/subscriptions', { method: 'POST', body: JSON.stringify(dto) });
    show(created);
    await refreshSubs();
  } catch (err) {
    show(err);
  }
});

document.getElementById('webhookForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const type = fd.get('type');
  const subscriptionId = fd.get('subscriptionId');

  try {
    const result = await api('/api/webhooks/stripe', {
      method: 'POST',
      body: JSON.stringify({ type, data: { subscriptionId } })
    });
    show(result);
    await refreshSubs();
  } catch (err) {
    show(err);
  }
});

document.getElementById('refreshPlans').addEventListener('click', async () => {
  try { await refreshPlans(); } catch (e) { show(e); }
});
document.getElementById('refreshSubs').addEventListener('click', async () => {
  try { await refreshSubs(); } catch (e) { show(e); }
});

(async function init(){
  try {
    await refreshPlans();
    await refreshSubs();
    show({ ok: true, message: 'Ready' });
  } catch (e) {
    show(e);
  }
})();

import http from 'node:http';

const PORT = Number(process.env.PORT || 4173);

const VALID_CATEGORIES = ['Plumbing', 'Roofing', 'Air Conditioning', 'Electrical'];
const VALID_STATUSES = ['Open', 'In Progress', 'Completed'];

let nextId = 103;
const workOrders = [
  { id: 101, title: 'Inspect upstairs bathroom leak', category: 'Plumbing', priority: 'Critical', status: 'Open' },
  { id: 102, title: 'Replace HVAC air filter', category: 'Air Conditioning', priority: 'Major', status: 'In Progress' },
];

const HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Home Services Work Order Portal</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 820px; margin: 2rem auto; padding: 0 1rem; color: #1f2937; }
    h1 { margin-bottom: 0.25rem; }
    .card { border: 1px solid #d1d5db; border-radius: 8px; padding: 1rem; margin: 1rem 0; }
    label { display: block; margin-top: 0.5rem; font-weight: 600; }
    input, select, button { padding: 0.45rem 0.65rem; margin-top: 0.25rem; font-size: 0.95rem; }
    .error { color: #b91c1c; font-weight: 600; margin-top: 0.5rem; }
    table { width: 100%; border-collapse: collapse; margin-top: 0.75rem; }
    th, td { border-bottom: 1px solid #e5e7eb; padding: 0.5rem; text-align: left; }
    .badge { padding: 0.15rem 0.5rem; border-radius: 999px; background: #e0f2fe; font-size: 0.85rem; }
  </style>
</head>
<body>
  <h1>Home Services Work Order Portal</h1>
  <p>Sample full-stack application for Playwright UI &amp; API contract automation.</p>

  <section class="card">
    <h2>Create Work Order</h2>
    <form id="create-form">
      <label for="title-input">Title</label>
      <input id="title-input" data-testid="title-input" type="text" placeholder="e.g. Repair roof flashing" />

      <label for="category-select">Category</label>
      <select id="category-select" data-testid="category-select">
        <option value="Plumbing">Plumbing</option>
        <option value="Roofing">Roofing</option>
        <option value="Air Conditioning">Air Conditioning</option>
        <option value="Electrical">Electrical</option>
      </select>

      <label for="priority-select">Priority</label>
      <select id="priority-select" data-testid="priority-select">
        <option value="Major">Major</option>
        <option value="Critical">Critical</option>
        <option value="Minor">Minor</option>
      </select>

      <div>
        <button type="submit" data-testid="create-submit">Create Work Order</button>
      </div>
      <div id="form-error" data-testid="form-error" class="error" role="alert" hidden></div>
    </form>
  </section>

  <section class="card">
    <h2>Work Orders</h2>
    <label for="status-filter">Filter by Status</label>
    <select id="status-filter" data-testid="status-filter">
      <option value="All">All</option>
      <option value="Open">Open</option>
      <option value="In Progress">In Progress</option>
      <option value="Completed">Completed</option>
    </select>

    <table>
      <thead>
        <tr><th>ID</th><th>Title</th><th>Category</th><th>Priority</th><th>Status</th><th>Action</th></tr>
      </thead>
      <tbody id="wo-tbody" data-testid="wo-tbody"></tbody>
    </table>
  </section>

  <script>
    const tbody = document.getElementById('wo-tbody');
    const filterEl = document.getElementById('status-filter');
    const form = document.getElementById('create-form');
    const errEl = document.getElementById('form-error');

    async function loadOrders() {
      const status = filterEl.value;
      const qs = status && status !== 'All' ? '?status=' + encodeURIComponent(status) : '';
      const res = await fetch('/api/work-orders' + qs);
      const data = await res.json();
      tbody.innerHTML = '';
      for (const wo of data.items) {
        const tr = document.createElement('tr');
        tr.setAttribute('data-testid', 'wo-row-' + wo.id);
        tr.innerHTML = '<td>' + wo.id + '</td><td>' + wo.title + '</td><td>' + wo.category + '</td><td>' + wo.priority + '</td><td><span class="badge" data-testid="wo-status-' + wo.id + '">' + wo.status + '</span></td><td><button type="button" data-testid="advance-btn-' + wo.id + '">Advance Status</button></td>';
        tr.querySelector('button').addEventListener('click', async () => {
          const next = wo.status === 'Open' ? 'In Progress' : 'Completed';
          await fetch('/api/work-orders/' + wo.id, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: next }),
          });
          await loadOrders();
        });
        tbody.appendChild(tr);
      }
    }

    filterEl.addEventListener('change', loadOrders);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errEl.hidden = true;
      errEl.textContent = '';
      const payload = {
        title: document.getElementById('title-input').value,
        category: document.getElementById('category-select').value,
        priority: document.getElementById('priority-select').value,
      };
      const res = await fetch('/api/work-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json();
        errEl.textContent = body.error || 'Failed to create work order';
        errEl.hidden = false;
        return;
      }
      document.getElementById('title-input').value = '';
      await loadOrders();
    });

    loadOrders();
  </script>
</body>
</html>`;

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => { raw += chunk; });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);

  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(HTML);
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/health') {
    sendJson(res, 200, { status: 'ok', count: workOrders.length });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/work-orders') {
    const status = url.searchParams.get('status');
    const items = status ? workOrders.filter((w) => w.status === status) : workOrders;
    sendJson(res, 200, { items });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/work-orders') {
    let body;
    try {
      body = await readBody(req);
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON payload' });
      return;
    }
    const title = String(body.title || '').trim();
    const category = String(body.category || '').trim();
    const priority = String(body.priority || 'Major').trim();

    if (title.length < 3) {
      sendJson(res, 400, { error: 'Title must be at least 3 characters' });
      return;
    }
    if (!VALID_CATEGORIES.includes(category)) {
      sendJson(res, 400, { error: 'Invalid category' });
      return;
    }
    const created = { id: nextId++, title, category, priority, status: 'Open' };
    workOrders.push(created);
    sendJson(res, 201, created);
    return;
  }

  const patchMatch = url.pathname.match(/^\/api\/work-orders\/(\d+)$/);
  if (req.method === 'PATCH' && patchMatch) {
    const id = Number(patchMatch[1]);
    const item = workOrders.find((w) => w.id === id);
    if (!item) {
      sendJson(res, 404, { error: 'Work order not found' });
      return;
    }
    const body = await readBody(req);
    if (!VALID_STATUSES.includes(body.status)) {
      sendJson(res, 400, { error: 'Invalid status' });
      return;
    }
    item.status = body.status;
    sendJson(res, 200, item);
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Server listening on http://127.0.0.1:${PORT}`);
});

const http = require('http');

const PORT = process.env.PORT || 4000;
const ORIGIN = process.env.CORS_ORIGIN || '*';

// In-memory store. Resets on restart -- that's fine for a test app.
let nextId = 1;
const tasks = [];

function seed(title, done) {
  tasks.push({ id: nextId++, title, done, createdAt: new Date().toISOString() });
}
seed('Wire the frontend to the API', true);
seed('Add a task from the UI', false);
seed('Restart the server and watch it all vanish', false);

function send(res, status, body) {
  const payload = body === undefined ? '' : JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': ORIGIN,
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) reject(new Error('body too large'));
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, `http://${req.headers.host}`);
  console.log(`${req.method} ${pathname}`);

  if (req.method === 'OPTIONS') return send(res, 204);

  if (pathname === '/api/health') {
    return send(res, 200, { status: 'ok', tasks: tasks.length, uptime: process.uptime() });
  }

  if (pathname === '/api/tasks' && req.method === 'GET') {
    return send(res, 200, tasks);
  }

  if (pathname === '/api/tasks' && req.method === 'POST') {
    let body;
    try {
      body = await readBody(req);
    } catch (err) {
      return send(res, 400, { error: err.message });
    }
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) return send(res, 400, { error: 'title is required' });
    const task = { id: nextId++, title, done: false, createdAt: new Date().toISOString() };
    tasks.push(task);
    return send(res, 201, task);
  }

  const match = pathname.match(/^\/api\/tasks\/(\d+)$/);
  if (match) {
    const id = Number(match[1]);
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) return send(res, 404, { error: 'task not found' });

    if (req.method === 'PATCH') {
      let body;
      try {
        body = await readBody(req);
      } catch (err) {
        return send(res, 400, { error: err.message });
      }
      const task = tasks[index];
      if (typeof body.title === 'string' && body.title.trim()) task.title = body.title.trim();
      if (typeof body.done === 'boolean') task.done = body.done;
      return send(res, 200, task);
    }

    if (req.method === 'DELETE') {
      const [removed] = tasks.splice(index, 1);
      return send(res, 200, removed);
    }
  }

  send(res, 404, { error: `no route for ${req.method} ${pathname}` });
});

server.listen(PORT, () => {
  console.log(`backend listening on http://localhost:${PORT}`);
});

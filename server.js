const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { nanoid } = require('nanoid');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware ---
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use(express.static('public'));

// --- In-memory data store ---
// Each project: { id, name, description, status, team: [{ name, role, avatarUrl }], createdAt, updatedAt }
const projects = [];

// Seed with example data
projects.push({
  id: nanoid(),
  name: 'Library App',
  description: 'A small app to manage books for the school library.',
  status: 'active',
  team: [
    { name: 'Sara', role: 'PM', avatarUrl: 'https://i.pravatar.cc/100?img=5' },
    { name: 'Omar', role: 'Backend', avatarUrl: 'https://i.pravatar.cc/100?img=12' }
  ],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});

// --- REST API ---
// List all projects
app.get('/api/projects', (req, res) => {
  res.json(projects);
});

// Get one project
app.get('/api/projects/:id', (req, res) => {
  const p = projects.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Project not found' });
  res.json(p);
});

// Create project
app.post('/api/projects', (req, res) => {
  const { name, description, status, team } = req.body || {};
  if (!name) return res.status(400).json({ error: 'name is required' });
  const now = new Date().toISOString();
  const project = {
    id: nanoid(),
    name,
    description: description || '',
    status: status || 'active',
    team: Array.isArray(team) ? team : [],
    createdAt: now,
    updatedAt: now
  };
  projects.push(project);
  res.status(201).json(project);
});

// Update project
app.put('/api/projects/:id', (req, res) => {
  const idx = projects.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Project not found' });
  const p = projects[idx];
  const { name, description, status, team } = req.body || {};
  if (name !== undefined) p.name = name;
  if (description !== undefined) p.description = description;
  if (status !== undefined) p.status = status;
  if (team !== undefined && Array.isArray(team)) p.team = team;
  p.updatedAt = new Date().toISOString();
  projects[idx] = p;
  res.json(p);
});

// Delete project
app.delete('/api/projects/:id', (req, res) => {
  const idx = projects.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Project not found' });
  const removed = projects.splice(idx, 1)[0];
  res.json({ ok: true, removed });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, projects: projects.length, timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'documents.json');

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

// ─── Collision-proof ID ───────────────────────────────────
// timestamp (ms) + 6 random alphanumeric chars = 1 in 2.1 billion chance of collision
function generateId() {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${Date.now()}-${rand}`;
}

// ─── Load / save ──────────────────────────────────────────
function loadDocuments() {
  if (fs.existsSync(DATA_FILE)) {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    try { return JSON.parse(raw); } catch { return { documents: [], nextUntitledIndex: 1 }; }
  }
  return { documents: [], nextUntitledIndex: 1 };
}

function saveDocuments(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

let store = loadDocuments();

// ─── GET all documents ────────────────────────────────────
app.get('/api/document/list', (req, res) => {
  res.json({ message: 'success', data: store.documents });
});

// ─── GET single document ──────────────────────────────────
app.get('/api/document/get/:id', (req, res) => {
  const doc = store.documents.find(d => d.id === req.params.id);
  if (!doc) return res.status(404).json({ message: 'error', error: 'Not found' });
  res.json({ message: 'success', data: doc });
});

// ─── STORE / UPDATE document ──────────────────────────────
app.post('/api/document/store', (req, res) => {
  let { id, title, content } = req.body;

  if (!title || title.trim() === '' || title.trim().toLowerCase() === 'untitled') {
    title = `Untitled ${store.nextUntitledIndex++}`;
  }

  const existing = store.documents.find(d => d.id === id);
  if (existing) {
    existing.title = title;
    existing.content = content;
    existing.updatedAt = new Date().toISOString();
    saveDocuments(store);
    return res.json({ message: 'success', data: existing });
  }

  const newDoc = {
    id: generateId(),
    title,
    content,
    pinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  store.documents.unshift(newDoc);
  saveDocuments(store);
  res.json({ message: 'success', data: newDoc });
});

// ─── PIN document ─────────────────────────────────────────
app.patch('/api/document/pin/:id', (req, res) => {
  const doc = store.documents.find(d => d.id === req.params.id);
  if (!doc) return res.status(404).json({ message: 'error', error: 'Not found' });
  doc.pinned = !doc.pinned;
  saveDocuments(store);
  res.json({ message: 'success', data: doc });
});

// ─── DELETE document ──────────────────────────────────────
app.delete('/api/document/delete/:id', (req, res) => {
  store.documents = store.documents.filter(d => d.id !== req.params.id);
  saveDocuments(store);
  res.json({ message: 'success' });
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
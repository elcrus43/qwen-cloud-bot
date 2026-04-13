const fs = require('fs');
const path = require('path');

const WIKI_FILE = path.join(__dirname, 'wiki.json');

// Загрузка wiki из файла
function load() {
  if (fs.existsSync(WIKI_FILE)) {
    return JSON.parse(fs.readFileSync(WIKI_FILE, 'utf8'));
  }
  return {};
}

// Сохранение wiki в файл
function save(data) {
  fs.writeFileSync(WIKI_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// Добавить запись: { title, content }
function add(title, content) {
  const wiki = load();
  const key = title.toLowerCase().trim();
  wiki[key] = { title, content, created: new Date().toISOString() };
  save(wiki);
  return wiki[key];
}

// Удалить запись по title
function remove(title) {
  const wiki = load();
  const key = title.toLowerCase().trim();
  const deleted = wiki[key];
  delete wiki[key];
  save(wiki);
  return deleted;
}

// Поиск по заголовкам и содержимому
function search(query) {
  const wiki = load();
  const q = query.toLowerCase();
  const results = [];
  
  for (const [key, entry] of Object.entries(wiki)) {
    if (key.includes(q) || entry.title.toLowerCase().includes(q) || entry.content.toLowerCase().includes(q)) {
      results.push(entry);
    }
  }
  
  return results;
}

// Получить все записи
function list() {
  const wiki = load();
  return Object.values(wiki).map(e => ({ title: e.title }));
}

// Получить релевантные записи для контекста AI
function getRelevantContext(query, maxEntries = 3) {
  const results = search(query);
  return results
    .slice(0, maxEntries)
    .map(e => `### ${e.title}\n${e.content}`)
    .join('\n\n');
}

module.exports = { add, remove, search, list, getRelevantContext };

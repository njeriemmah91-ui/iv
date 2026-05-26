const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '..', 'database', 'data.json');

const defaultData = {
  moods: [],
  journal_entries: [],
  nextMoodId: 1,
  nextJournalId: 1
};

function ensureDbFile() {
  if (!fs.existsSync(DB_FILE)) {
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf8');
  }
}

function readData() {
  ensureDbFile();
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  return JSON.parse(raw);
}

function writeData(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function sortByDateDesc(items) {
  return items.slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

const db = {
  getMoods() {
    const data = readData();
    return sortByDateDesc(data.moods);
  },

  addMood({ emoji, label, note }) {
    const data = readData();
    const newMood = {
      id: data.nextMoodId++,
      emoji,
      label,
      note,
      created_at: new Date().toISOString()
    };
    data.moods.push(newMood);
    writeData(data);
    return newMood;
  },

  deleteMood(id) {
    const data = readData();
    data.moods = data.moods.filter((m) => m.id !== Number(id));
    writeData(data);
  },

  getMoodStats() {
    const moods = readData().moods;
    const statsMap = moods.reduce((acc, mood) => {
      const key = `${mood.label}||${mood.emoji}`;
      if (!acc[key]) acc[key] = { label: mood.label, emoji: mood.emoji, count: 0 };
      acc[key].count += 1;
      return acc;
    }, {});
    return Object.values(statsMap).sort((a, b) => b.count - a.count);
  },

  getJournalEntries() {
    const data = readData();
    return sortByDateDesc(data.journal_entries);
  },

  addJournal({ title, content, mood }) {
    const data = readData();
    const newEntry = {
      id: data.nextJournalId++,
      title,
      content,
      mood,
      created_at: new Date().toISOString()
    };
    data.journal_entries.push(newEntry);
    writeData(data); 
    
    return newEntry;
  },

  deleteJournal(id) {
    const data = readData();
    data.journal_entries = data.journal_entries.filter((entry) => entry.id !== Number(id));
    writeData(data);
  }
};

module.exports = db;

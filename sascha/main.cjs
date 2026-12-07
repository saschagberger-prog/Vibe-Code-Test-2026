const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

const SASCHA_AGENT_ID = process.env.SASCHA_AGENT_ID || '01a250b5-6dae-708f-a354-ddaca33ecb3f';
const AGENTS_URL = 'https://api.mistral.ai/v1/agents/completions';
const MAX_MESSAGES = 100;

function contentToText(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .filter((chunk) => chunk && chunk.type === 'text')
      .map((chunk) => chunk.text)
      .join('');
  }
  return '';
}

function isValidMessages(messages) {
  return (
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.length <= MAX_MESSAGES &&
    messages.every(
      (m) =>
        m &&
        typeof m === 'object' &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0
    )
  );
}

async function askSascha(messages) {
  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey) {
    const err = new Error('MISTRAL_API_KEY fehlt. Bitte als Umgebungsvariable setzen.');
    err.code = 'NO_API_KEY';
    throw err;
  }
  if (!isValidMessages(messages)) {
    const err = new Error('Ungültige Nachrichtenliste.');
    err.code = 'BAD_MESSAGES';
    throw err;
  }

  const res = await fetch(AGENTS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ agent_id: SASCHA_AGENT_ID, messages }),
  });

  if (!res.ok) {
    const body = await res.text();
    const err = new Error(`Agenten-API ${res.status}: ${body.slice(0, 300)}`);
    err.code = 'API_ERROR';
    throw err;
  }

  const data = await res.json();
  const reply = contentToText(data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content);
  if (!reply) {
    const err = new Error('Leere Antwort vom Agenten.');
    err.code = 'EMPTY_REPLY';
    throw err;
  }
  return { reply };
}

function createWindow() {
  const win = new BrowserWindow({
    width: 480,
    height: 640,
    minWidth: 360,
    minHeight: 480,
    autoHideMenuBar: true,
    backgroundColor: '#1b1b1b',
    title: 'Sascha',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.loadFile(path.join(__dirname, 'index.html'));
}

ipcMain.handle('sascha:ask', (_event, messages) => askSascha(messages));

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

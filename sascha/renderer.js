const logEl = document.getElementById('log');
const statusEl = document.getElementById('status');
const micBtn = document.getElementById('mic');
const textEl = document.getElementById('text');
const sendBtn = document.getElementById('send');

const history = [];

function setStatus(text) {
  statusEl.textContent = text;
}

function addMessage(role, text) {
  const div = document.createElement('div');
  div.className = `msg ${role}`;
  div.textContent = text;
  logEl.appendChild(div);
  logEl.scrollTop = logEl.scrollHeight;
}

function speak(text) {
  if (!('speechSynthesis' in window)) {
    setStatus('Bereit');
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'de-DE';
  const voice = speechSynthesis
    .getVoices()
    .find((v) => v.lang && v.lang.toLowerCase().startsWith('de'));
  if (voice) utterance.voice = voice;
  utterance.onstart = () => setStatus('Sascha spricht …');
  utterance.onend = () => setStatus('Bereit');
  utterance.onerror = () => setStatus('Bereit');
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}

async function sendText(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) return;
  textEl.value = '';
  addMessage('user', trimmed);
  history.push({ role: 'user', content: trimmed });
  setStatus('Sascha denkt …');
  try {
    const { reply } = await window.sascha.ask(history);
    history.push({ role: 'assistant', content: reply });
    addMessage('assistant', reply);
    speak(reply);
  } catch (err) {
    setStatus(`Fehler: ${err.message}`);
  }
}

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;

if (Recognition) {
  recognition = new Recognition();
  recognition.lang = 'de-DE';
  recognition.interimResults = true;
  recognition.continuous = false;

  recognition.onstart = () => {
    micBtn.classList.add('listening');
    setStatus('Hört zu …');
  };
  recognition.onresult = (event) => {
    const transcript = Array.from(event.results)
      .map((result) => result[0].transcript)
      .join('');
    textEl.value = transcript;
    const last = event.results[event.results.length - 1];
    if (last.isFinal && transcript.trim()) {
      sendText(transcript);
    }
  };
  recognition.onerror = (event) => {
    setStatus(`Mikrofon-Fehler: ${event.error}`);
  };
  recognition.onend = () => {
    micBtn.classList.remove('listening');
    if (statusEl.textContent === 'Hört zu …') setStatus('Bereit');
  };
} else {
  micBtn.disabled = true;
  micBtn.title = 'Spracherkennung nicht verfügbar – bitte tippen';
  setStatus('Bereit (nur Texteingabe)');
}

function startListening() {
  if (!recognition) return;
  try {
    recognition.start();
  } catch {
    // ignorieren: Recognition läuft bereits
  }
}

function stopListening() {
  if (recognition) recognition.stop();
}

micBtn.addEventListener('pointerdown', startListening);
micBtn.addEventListener('pointerup', stopListening);
micBtn.addEventListener('pointerleave', stopListening);

sendBtn.addEventListener('click', () => sendText(textEl.value));
textEl.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') sendText(textEl.value);
});

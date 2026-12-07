# Sascha – Sprachassistent (minimale Desktop-App)

Minimale Electron-Desktop-App in diesem Projekt: Du sprichst mit dem **Sascha-Agenten** aus
Mistral Studio (Agenten-ID `01a250b5-6dae-708f-a354-ddaca33ecb3f`) und hörst seine Antwort.

- **Sprechen:** Mikrofon-Button gedrückt halten (Push-to-Talk) oder Text eintippen und Enter.
- **Ohren:** Spracherkennung über die Web Speech API (`de-DE`) im Renderer.
- **Hirn:** Agents API `POST /v1/agents/completions` – wird nur aus dem Electron-Main-Prozess
  aufgerufen, damit der API-Key nie im Renderer landet.
- **Mund:** Sprachausgabe über `speechSynthesis` mit deutscher Stimme (`de-DE`).

## API-Key setzen (nie committen)

```bash
# Linux / macOS
export MISTRAL_API_KEY="dein-schluessel"

# Windows (PowerShell)
$env:MISTRAL_API_KEY="dein-schluessel"
```

Key holen: [console.mistral.ai](https://console.mistral.ai) → API Keys.
`.env` ist in `.gitignore` – Keys gehören in die Umgebung, nicht ins Repo.

## Starten

```bash
npm install        # einmalig im Projekt-Root (installiert u. a. electron)
npm run sascha     # startet die Desktop-App
```

Die Agenten-ID kann über die Umgebungsvariable `SASCHA_AGENT_ID` überschrieben werden.

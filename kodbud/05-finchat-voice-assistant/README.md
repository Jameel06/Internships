# 🎙️ FinChat — Voice Finance Assistant

A speech-first finance tutor. Tap the mic, ask about SIP, P/E, tax or markets, and
hear the answer read back — with the same explanation on screen.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Web Speech](https://img.shields.io/badge/Web%20Speech-API-4285F4?style=flat-square&logo=googlechrome&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-Llama%203.1-f55036?style=flat-square)
![Vercel](https://img.shields.io/badge/Vercel-deployed-000000?style=flat-square&logo=vercel&logoColor=white)

> Kodbud Data Science & AI Internship · Task 05 · rebuilt for the web

**Live app:** [Open FinChat ↗](https://finchat-voice-assistant.vercel.app/)

---

## Overview

The Streamlit version recorded audio, sent it to Google's recogniser, called Groq,
then generated an MP3 with gTTS. This rebuild removes the audio server entirely:

| Step | Old stack | Web version |
| :--- | :--- | :--- |
| Speech → text | `speech_recognition` + Google API | **Web Speech API** (`SpeechRecognition`) |
| Answer | Groq Python SDK | Groq via a **Vercel function** |
| Text → speech | gTTS + base64 MP3 | **SpeechSynthesis** (device voices) |

That means no upload, no temp files, no audio quota — and the voice is instant.

## Features

- **Mic button** with live interim transcript; the final sentence is sent automatically
- **Spoken replies** with a toggle, plus a “Speak” button on every answer
- Status pill: ready / listening / thinking / speaking
- Typing and keyboard input as a fallback
- Short, listenable answers (system prompt limited to 2–4 sentences)
- Six suggested questions, full transcript, clear conversation
- Detects unsupported browsers and explains what to use instead
- API key stays on the server; the client bundle has no secret

## Voice pipeline

```
mic → SpeechRecognition (en-IN) → transcript
    → POST /api/chat → Groq llama-3.1-8b-instant
    → reply → rendered + SpeechSynthesisUtterance (en-IN)
```

Speech recognition works best in **Chrome or Edge**; speech output works in all
modern browsers. On iOS, the first spoken reply may require a tap because of
autoplay rules.

## Tech stack

| Layer | Choice |
| :--- | :--- |
| UI | React 19 + TypeScript |
| Build | Vite 8 |
| Speech in | Web Speech API |
| Speech out | SpeechSynthesis API |
| LLM | Groq · `llama-3.1-8b-instant` |
| Hosting | Vercel (static site + one function) |

## Project structure

```
05-finchat-voice-assistant/
├── web/
│   ├── api/chat.js        # Vercel function wrapper
│   ├── server/voice.js    # prompt + Groq call
│   ├── src/
│   │   ├── App.tsx        # recognition, synthesis, chat UI
│   │   └── styles.css
│   ├── vite.config.js     # dev server mirrors /api/chat
│   └── package.json
└── README.md
```

## Run locally

```bash
cd web
npm install
GROQ_API_KEY=gsk_your_key npm run dev
```

Microphone access needs `localhost` or HTTPS; `http://127.0.0.1` is treated as a
secure context by Chrome.

```bash
npm run build      # production build → dist/
```

## Deploy on Vercel

| Setting | Value |
| :--- | :--- |
| **Root Directory** | `kodbud/05-finchat-voice-assistant/web` |
| **Framework** | Vite |
| **Build command** | `npm run build` |
| **Output directory** | `dist` |
| **Environment variable** | `GROQ_API_KEY` = your Groq key |

## ⚠️ Notes

- Speech recognition sends audio to the browser vendor's service (Google on Chrome).
  The transcript, not the audio, goes to our function.
- Educational content only — not investment advice.

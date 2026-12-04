# 🎙️ FinChat — Voice Finance Assistant

A hands-free finance assistant: **speak** your question, get an answer in the chat
and **hear it read aloud**.

> Kodbud Data Science & AI Internship · Task 05 · April 2026

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Streamlit](https://img.shields.io/badge/Streamlit-FF4B4B?style=flat-square&logo=streamlit&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-LLM-f55036?style=flat-square)

---

## What it does

1. **Record** — the browser microphone captures your question
   (`audio-recorder-streamlit`).
2. **Transcribe** — `SpeechRecognition` sends the audio to Google's speech API and
   returns text.
3. **Think** — the text goes to a Groq-hosted `llama-3.1-8b-instant` model with a
   finance-expert system prompt.
4. **Speak** — the reply is converted to MP3 with **gTTS** and played back
   automatically, with a text transcript beside it.

Typing works too — voice is an extra input path, not a replacement.

## Features

- Voice input with duplicate-recording protection (MD5 hash of the audio buffer)
- Spoken replies generated on the fly, embedded as base64 audio
- Chat history with both text and audio for every answer
- Dark, custom-styled Streamlit interface
- Graceful fallback if speech recognition fails ("Could not understand audio")

## Tech stack

| Layer | Tool |
| :--- | :--- |
| UI | Streamlit |
| Speech → text | `SpeechRecognition` + Google Web Speech API |
| Recording | `audio-recorder-streamlit` |
| LLM | Groq — `llama-3.1-8b-instant` |
| Text → speech | `gTTS` |
| Audio utils | `pydub` |

## Run it

```bash
pip install -r requirements.txt
```

`.env`:

```env
GROQ_API_KEY=your_groq_key_here
```

```bash
streamlit run app.py
```

> The app needs microphone permission in the browser. Deployments such as Streamlit
> Community Cloud support this over HTTPS.

## Structure

| File | Purpose |
| :--- | :--- |
| `app.py` | UI, recording, transcription, TTS playback |
| `utils.py` | Groq client and the finance system prompt |
| `runtime.txt` | Python version pin for deployment |

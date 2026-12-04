# 📩 Spam Message Classifier

An AI-powered SMS spam detector: paste a message, get **Spam**, **Not Spam** or
**Uncertain**, with a confidence score.

> Kodbud Data Science & AI Internship · Task 03 · March 2026

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Streamlit](https://img.shields.io/badge/Streamlit-FF4B4B?style=flat-square&logo=streamlit&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?style=flat-square&logo=scikitlearn&logoColor=white)

---

## What it does

- Trained on the **SMS Spam Collection** dataset (`spam.csv`, 5,572 messages).
- **TF-IDF** converts each message into a weighted word vector.
- **Naive Bayes** classifies it, and `predict_proba` gives the confidence.
- The app adds a third outcome: if confidence is below **55%** it says
  *⚠️ Uncertain* instead of forcing a guess.

## Why a confidence band?

Real classifiers are often confidently wrong on short or unusual messages.
Showing an "uncertain" state is more honest than a hard label and makes the
detector easier to trust.

| Confidence | Output |
| :--- | :--- |
| ≥ 55%, spam | 🚨 Spam |
| ≥ 55%, ham | ✅ Not Spam |
| < 55% | ⚠️ Uncertain |

## Tech stack

| Layer | Tool |
| :--- | :--- |
| UI | Streamlit |
| Text features | scikit-learn `TfidfVectorizer` |
| Model | Multinomial Naive Bayes |
| Artefacts | `model.pkl`, `vectorizer.pkl` |

## Files

| File | Purpose |
| :--- | :--- |
| `app.py` | Streamlit interface and prediction logic |
| `model.py` | Loads the pickled model + vectoriser and exposes `predict_message()` |
| `spam.csv` | Labelled SMS dataset |
| `model.pkl` / `vectorizer.pkl` | Pre-trained artefacts, ready to use |

## Run it

```bash
pip install -r requirements.txt
streamlit run app.py
```

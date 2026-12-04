# 📊 Financial Sentiment Analyzer

Paste a piece of financial news and the app tells you whether it reads **bullish**
or **bearish**, with a confidence score.

> Kodbud Data Science & AI Internship · Task 02 · March 2026

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Streamlit](https://img.shields.io/badge/Streamlit-FF4B4B?style=flat-square&logo=streamlit&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?style=flat-square&logo=scikitlearn&logoColor=white)

---

## What it does

- Loads a small labelled dataset of financial headlines (`data.csv`).
- Vectorises the text with **TF-IDF**.
- Trains a **Logistic Regression** classifier on startup.
- Classifies new text as `positive` → 📈 **Bullish** or `negative` → 📉 **Bearish**,
  showing the model's confidence as a percentage.

## Dataset

`data.csv` holds 19 labelled headlines (10 positive, 9 negative) covering Indian
market names such as Reliance, TCS and HDFC Bank. It is deliberately small — the
point of the task was the NLP pipeline, not a production-grade model.

| text | label |
| :--- | :--- |
| Reliance reports strong quarterly earnings growth | positive |
| Stock market rallies after positive global cues | positive |
| ... | ... |

`test.txt` contains free text for trying the model by hand.

## Tech stack

| Layer | Tool |
| :--- | :--- |
| UI | Streamlit |
| Text features | scikit-learn `TfidfVectorizer` |
| Model | `LogisticRegression` |
| Data | pandas |

## Run it

```bash
pip install -r requirements.txt
streamlit run app.py
```

## Retraining

`model.py` trains the same pipeline with a stratified 70/30 split, prints the test
accuracy and saves `model.pkl` + `vectorizer.pkl`:

```bash
python model.py
```

## Notes

With 19 training examples the vocabulary is tiny, so the model reacts strongly to
words it has seen (e.g. *growth*, *rallies*, *falls*). A real system would need
thousands of labelled headlines, negation handling and a held-out benchmark.

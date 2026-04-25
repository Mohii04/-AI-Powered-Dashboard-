# AI Data Dashboard (FastAPI + Ollama)

A stunning, modern data dashboard built with FastAPI, vanilla HTML/JS/CSS (Glassmorphism UI), and powered by local LLMs via Ollama.

## Features
- **Upload Datasets**: Support for CSV and Excel files.
- **Data Visualization**: Beautiful, interactive charts powered by Chart.js.
- **Auto Insights**: Generate business insights using a local LLM.
- **AI Chat**: Ask questions directly about your dataset.
- **Premium UI**: Deep dark mode, glassmorphic elements, smooth micro-animations.

## Tech Stack
- **Backend**: Python (FastAPI, Pandas)
- **Frontend**: HTML5, CSS3, JavaScript (Chart.js)
- **AI Engine**: Ollama (Gemma model)

---

## Setup Instructions

### 1. Prerequisites
You need to install **Python 3.9+** and **Ollama**.
- [Download Python](https://www.python.org/downloads/)
- [Download Ollama](https://ollama.com/download)

### 2. Install Python Dependencies
Open your terminal in the project directory and install the requirements:

```bash
pip install -r requirements.txt
```

### 3. Setup Ollama (Local AI)
You need to pull the Gemma model to run the AI features locally. In a separate terminal, run:

```bash
ollama run gemma:2b
```
*(You can leave this terminal open or close it once it finishes downloading; Ollama will run in the background. If you prefer a larger model, use `ollama run gemma:7b` and update `main.py` accordingly).*

### 4. Run the Dashboard
Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

### 5. Access the App
Open your browser and navigate to:
[http://127.0.0.1:8000](http://127.0.0.1:8000)

Enjoy your AI-powered data dashboard!

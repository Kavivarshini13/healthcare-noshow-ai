# AI-Driven Healthcare Appointment No-Show Prediction & Personalized Reminder System

Full-stack web application built with **Python + Flask + Scikit-learn** on the backend and **React + TypeScript + Vite + Tailwind CSS** on the frontend.

## Features
- **Dashboard**: Executive overview, quick actions, and live session prediction history.
- **Predict No-Show**: 14-field patient & appointment form with validation, animated 8-step ML prediction pipeline, circular probability gauge, configurable Low/Medium/High thresholds, and contributing-factor explanations.
- **AI Reminder**: Personalized patient reminder generator with tone, communication channel, health tips, and multi-language options, animated 4-step generation pipeline, Copy, Download, and honest SMS gateway status.
- **Analytics**: Measured model comparison (`Logistic Regression`, `Decision Tree`, `Random Forest`, `Gradient Boosting`), interactive Confusion Matrix heatmap, Key Insights, and breakdown charts on a synthetic demonstration dataset.
- **About**: Project overview, workflow diagram, actual technology stack, responsible AI & privacy principles, and project goals.

## Running the Application

1. **Build the frontend** (if not already built):
   ```bash
   cd frontend
   npm install
   npm run build
   ```
2. **Start the Flask + Scikit-learn server** (serves both `/api/*` and the built frontend):
   ```bash
   python backend/app.py
   ```
   Open `http://127.0.0.1:5000` in your browser.

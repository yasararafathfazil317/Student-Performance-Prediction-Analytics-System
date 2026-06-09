# Lumina Insight: Student Performance Prediction & Analytics System

Lumina Insight is a state-of-the-art web application designed for academic directors and educators to track, analyze, and predict student academic performance. By combining a modern **React (Vite) Frontend** and a robust **Python Flask Backend**, the system integrates a **Random Forest Regressor** to predict student CGPAs and leverages the **Google Gemini API (gemini-2.5-flash)** as an interactive Academic Advisor Chatbot.

---

## 🏗️ System Architecture

The application is split into two primary layers and utilizes a MySQL database for persistent storage:

```mermaid
flowchart TD
    subgraph Frontend ["React UI (Vite)"]
        Dash[Dashboard Page]
        Stud[Students Management]
        Pred[AI Predictor UI]
        Anal[Analytics Charts]
        Chat[AI Advisor Chat Box]
    end

    subgraph Backend ["Flask REST API"]
        App[app.py]
        SR[Student Routes]
        PR[Prediction & Chat Routes]
        RF[Random Forest Predictor]
        GA[Gemini Advisor Helper]
        TM[Model Trainer]
    end

    subgraph Database ["Data Store"]
        MySQL[(MySQL Database)]
    end

    subgraph External ["External APIs"]
        Gemini[Google Gemini API]
    end

    Frontend --> |REST Requests| Backend
    Backend --> |SQL Queries| MySQL
    Backend --> |Predict CGPA| RF
    Backend --> |Ask Questions| GA
    GA --> |caching_sha2_password| Gemini
    TM --> |Retrain Model| MySQL
```

### Key Components:
- **Frontend (Vite + React)**: Built with a responsive dark-mode glassmorphic theme. Uses Chart.js for data visualization, Lucide icons, and Axios to connect to the backend.
- **Backend (Python Flask)**: Implements REST routes, SQLAlchemy ORM, and integrates Python's machine learning stack.
- **Database (MySQL)**: Stores core student details and predictive historical categories.
- **Machine Learning (Random Forest)**: A regression model trained on attendance, study hours, internal marks, and assignment grades to predict CGPA.
- **Generative AI (Gemini 2.5 Flash)**: Acts as the chatbot advisor, reading DB records as context to answer user queries while strictly ignoring off-topic questions.

---

## 📂 File Architecture

```
student_cgpa/
│
├── README.md                           # Main project documentation
├── backend/                            # Python Flask Backend
│   ├── app.py                          # Flask application entry point
│   ├── .env                            # Environment variables (API keys, DB URI)
│   ├── database/
│   │   └── db.py                       # SQLAlchemy models (Student, Prediction)
│   ├── routes/
│   │   ├── student_routes.py           # Student CRUD handlers
│   │   └── prediction_routes.py        # ML Prediction, chat & retrain routes
│   ├── models/
│   │   ├── predictor.py                # Random Forest model inference cache
│   │   ├── train_model.py              # ML retraining script
│   │   └── gemini_advisor.py           # Gemini API connection helper
│   ├── datasets/
│   │   └── students.csv                # CSV backing for Random Forest training
│   └── saved_models/
│       └── random_forest.pkl           # Saved weights of trained model
│
└── frontend/                           # React Frontend (Vite)
    ├── package.json                    # Package metadata & dependencies
    ├── index.html                      # HTML root template
    ├── vite.config.js                  # Vite compiler configurations
    └── src/
        ├── App.jsx                     # Top-level Routing and Layout
        ├── main.jsx                    # React bootstrap entry point
        ├── index.css                   # Global styling sheet
        ├── App.css                     # Custom component classes & animations
        ├── pages/
        │   ├── Dashboard.jsx           # Dashboard with Chat Box & line chart
        │   ├── Students.jsx            # Student profiles and management table
        │   ├── Prediction.jsx          # Individual student predictor form
        │   └── Analytics.jsx           # Scatter, line, and bar comparison charts
        └── services/
            └── api.js                  # Axios client endpoints configurations
```

---

## 🔌 API Reference

All requests must be directed to the backend server (default: `http://localhost:5000`).

### 1. Student Management
- **`GET /students/`**: Returns a list of all students. Calculates their predicted CGPA and performance risk level dynamically on-the-fly.
- **`POST /students/`**: Adds a new student record.
  - *Payload:* `{"student_name": "...", "roll_no": "...", "department": "...", "attendance": 85.0, "study_hours": 6.0, "internal_marks": 22.0, "assignment_score": 24.0}`
- **`PUT /students/<id>`**: Updates an existing student record.
- **`DELETE /students/<id>`**: Deletes a student record.

### 2. Prediction & Model Control
- **`POST /predict/`**: Evaluates individual metrics using the Random Forest regressor and returns CGPA and recommended intervention strategy.
- **`POST /predict/retrain`**: Reads the entire student database, appends records to the training set, retrains the Random Forest Regressor, and updates the saved model binary.

### 3. AI Academic Chatbot
- **`POST /predict/chat`**: Sends a prompt to the AI academic advisor.
  - *Payload:* `{"message": "Who is the student with the highest study hours?"}`
  - *Behavior:* Resolves the database contents as context. If the question is outside the scope of the student database, it returns: `"This information is not in the student records data."`

---

## 🚀 Getting Started

### 1. Database Configuration
Create the database and tables in your MySQL server:
```sql
CREATE DATABASE student_cgpa_db;
USE student_cgpa_db;

CREATE TABLE students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_name VARCHAR(100) NOT NULL,
    roll_no VARCHAR(50) NOT NULL UNIQUE,
    department VARCHAR(50) NOT NULL,
    attendance FLOAT NOT NULL,
    study_hours FLOAT NOT NULL,
    internal_marks FLOAT NOT NULL,
    assignment_score FLOAT NOT NULL
);

CREATE TABLE predictions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    predicted_cgpa FLOAT NOT NULL,
    performance_category VARCHAR(50) NOT NULL,
    prediction_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL
);
```

Configure [backend/.env](backend/.env):
```env
GEMINI_API_KEY=YOUR_API_KEY
SQLALCHEMY_DATABASE_URI=mysql+pymysql://root:dhilshath123@localhost/student_cgpa_db
```

### 2. Running Backend Server
```bash
cd backend
# Activate virtual environment
.\venv\Scripts\activate
# Train base model
python models/train_model.py
# Start application
python app.py
```

### 3. Running Frontend Client
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your web browser.

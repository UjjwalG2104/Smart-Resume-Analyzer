# Smart Resume Analyzer (AI + ATS Checker)

A full-stack web application that analyzes resumes using AI and ATS (Applicant Tracking System) scoring.

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript, Bootstrap
- **Backend**: Java Spring Boot (REST API)
- **AI Microservice**: Python Flask (NLP-based resume analysis)
- **Database**: MongoDB

## Features

1. User Authentication (Register/Login)
2. Resume Upload (PDF/DOCX support)
3. AI Resume Analysis with ATS scoring
4. Job Role Prediction
5. Dashboard with visual analytics
6. PDF Report Generation

## Project Structure

```
Smart Resume Analyzer/
├── frontend/           # Web UI (HTML, CSS, JS, Bootstrap)
├── backend-java/      # Spring Boot REST API
├── ai-python/         # Flask AI microservice
├── database/          # MongoDB schemas and setup
└── README.md         # This file
```

## Quick Start

1. **Setup MongoDB**:
   ```bash
   cd database
   mongod --dbpath ./data
   ```

2. **Start Python AI Service**:
   ```bash
   cd ai-python
   pip install -r requirements.txt
   python app.py
   ```

3. **Start Java Backend**:
   ```bash
   cd backend-java
   mvn spring-boot:run
   ```

4. **Open Frontend**:
   ```bash
   cd frontend
   # Open index.html in browser or serve with live server
   ```

## API Endpoints

### Java Backend (Port: 8080)
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/resume/upload` - Upload and analyze resume
- `GET /api/resume/analysis/{userId}` - Get user's analysis history

### Python AI Service (Port: 5000)
- `POST /analyze` - Analyze resume text
- `POST /predict-role` - Predict job role

## Database Schema

### Users Collection
```json
{
  "_id": "ObjectId",
  "name": "String",
  "email": "String", 
  "password": "String",
  "createdAt": "Date"
}
```

### Resume_Analysis Collection
```json
{
  "_id": "ObjectId",
  "userId": "ObjectId",
  "score": "Number",
  "skillsFound": ["String"],
  "skillsMissing": ["String"],
  "suggestions": ["String"],
  "predictedRole": "String",
  "date": "Date"
}
```

## Dependencies

### Java (Spring Boot)
- Spring Web
- Spring Data MongoDB
- Spring Security
- Apache Tika

### Python (Flask)
- Flask
- scikit-learn
- spaCy
- NLTK
- pandas

### Frontend
- Bootstrap 5
- Chart.js
- Axios

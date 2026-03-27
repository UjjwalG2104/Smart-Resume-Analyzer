# Setup Guide

## Prerequisites

Make sure you have the following installed on your system:

1. **Java 17+** - [Download here](https://adoptium.net/)
2. **Maven 3.6+** - [Installation guide](https://maven.apache.org/install.html)
3. **Python 3.8+** - [Download here](https://www.python.org/)
4. **MongoDB 5.0+** - [Download here](https://www.mongodb.com/try/download/community)
5. **Node.js 16+** (for frontend development) - [Download here](https://nodejs.org/)

## Quick Setup

### 1. Database Setup

Start MongoDB and run the setup script:

```bash
# Start MongoDB (Windows)
mongod --dbpath "C:\data\db"

# Run setup script (in a new terminal)
mongo < database/setup.js
```

### 2. Python AI Service

```bash
cd ai-python

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Download spaCy model
python -m spacy download en_core_web_sm

# Start the AI service
python app.py
```

The AI service will start on `http://localhost:5000`

### 3. Java Backend

```bash
cd backend-java

# Build the project
mvn clean install

# Run the application
mvn spring-boot:run
```

The Java backend will start on `http://localhost:8080`

### 4. Frontend

```bash
cd frontend

# Option 1: Use a live server extension in VS Code
# Option 2: Serve with Node.js
npx serve .

# Option 3: Open directly in browser
# Open index.html in your web browser
```

The frontend will be available on `http://localhost:5500` (or similar)

## Testing the Application

### 1. Register a New User

1. Open the frontend in your browser
2. Click on "Register" tab
3. Enter your details:
   - Name: John Doe
   - Email: john@example.com
   - Password: password123
4. Click "Register"

### 2. Upload a Resume

1. After registration, you'll see the upload section
2. Drag and drop a PDF or DOCX file
3. Or click "Choose File" to browse
4. Wait for the AI analysis to complete

### 3. View Results

The dashboard will show:
- ATS Score (0-100)
- Predicted job role
- Found vs missing skills
- Improvement suggestions
- Skills analysis chart

### 4. Download Report

Click "Download PDF Report" to generate a detailed analysis report.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Resume Analysis
- `POST /api/resume/upload` - Upload and analyze resume
- `GET /api/resume/analysis/{userId}` - Get user's analysis history
- `GET /api/resume/analysis/detail/{analysisId}` - Get specific analysis

### AI Service
- `POST /analyze` - Analyze resume text
- `POST /predict-role` - Predict job role
- `GET /health` - Health check

## Sample Resume for Testing

Create a sample resume with the following content to test the system:

```
John Doe
Software Engineer
Email: john@example.com | Phone: (555) 123-4567

SUMMARY
Experienced software engineer with 5+ years of experience in web development.
Skilled in JavaScript, React, Node.js, and Python.

EXPERIENCE
Senior Software Engineer - Tech Corp (2020-Present)
- Developed and maintained web applications using React and Node.js
- Improved application performance by 40%
- Led a team of 3 junior developers

Software Developer - StartupXYZ (2018-2020)
- Built responsive web applications with JavaScript and HTML/CSS
- Collaborated with cross-functional teams
- Implemented RESTful APIs

SKILLS
- Programming: JavaScript, Python, Java, HTML, CSS
- Frameworks: React, Node.js, Express, Django
- Tools: Git, Docker, AWS, MongoDB
- Other: Agile, Scrum, REST APIs

EDUCATION
Bachelor of Science in Computer Science
University of Technology (2014-2018)
```

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Make sure MongoDB is running
   - Check the connection string in `application.properties`

2. **Python Dependencies Error**
   - Activate virtual environment
   - Run `pip install -r requirements.txt` again
   - Download spaCy model: `python -m spacy download en_core_web_sm`

3. **Java Build Error**
   - Check Java version (must be 17+)
   - Update Maven dependencies: `mvn clean install`

4. **CORS Error**
   - Make sure all services are running
   - Check CORS configuration in Java backend

5. **File Upload Error**
   - Check file size (max 10MB)
   - Ensure file is PDF or DOCX format

### Port Conflicts

If you encounter port conflicts, you can change the ports:

- Java Backend: Edit `src/main/resources/application.properties`
- Python Service: Edit `ai-python/app.py`
- Frontend: Use a different port with live server

## Development Mode

### Frontend Development

For frontend development with hot reload:

```bash
cd frontend
npm install
npm run dev
```

### Backend Development

For Java development with hot reload:

```bash
cd backend-java
mvn spring-boot:run -Dspring-boot.run.jvmArguments="-Dspring.devtools.restart.enabled=true"
```

### AI Service Development

For Python development with auto-reload:

```bash
cd ai-python
pip install flask-reload
python app.py
```

## Production Deployment

### Environment Variables

Set the following environment variables for production:

```bash
# Database
MONGODB_URI=mongodb://your-mongodb-uri/resume_analyzer

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRATION=86400000

# AI Service
AI_SERVICE_URL=http://your-ai-service-url

# File Upload
MAX_FILE_SIZE=10485760  # 10MB in bytes
```

### Docker Deployment

You can containerize the application using Docker. Create `Dockerfile` for each service and use `docker-compose` for orchestration.

## Security Considerations

1. Change the default JWT secret in production
2. Use HTTPS in production
3. Implement rate limiting for API endpoints
4. Validate all user inputs
5. Use environment variables for sensitive data

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the logs for each service
3. Ensure all services are running and connected
4. Test with the sample resume provided above

from flask import Flask, request, jsonify
from flask_cors import CORS
import re
import json
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
import pickle
import os
import nltk
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords
import spacy

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

app = Flask(__name__)
CORS(app)

# Load spaCy model
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    print("Downloading spaCy model...")
    os.system("python -m spacy download en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")

# Job role skills database
JOB_ROLES_SKILLS = {
    "Web Developer": [
        "HTML", "CSS", "JavaScript", "React", "Angular", "Vue.js", "Node.js",
        "Python", "Django", "Flask", "PHP", "Laravel", "MySQL", "MongoDB",
        "Git", "REST API", "GraphQL", "TypeScript", "Bootstrap", "jQuery"
    ],
    "Data Scientist": [
        "Python", "R", "SQL", "Machine Learning", "Deep Learning", "TensorFlow",
        "PyTorch", "Scikit-learn", "Pandas", "NumPy", "Matplotlib", "Seaborn",
        "Statistics", "Data Analysis", "Jupyter", "Apache Spark", "Tableau",
        "Power BI", "Excel", "Data Visualization", "NLP"
    ],
    "Software Engineer": [
        "Java", "Python", "C++", "C#", "JavaScript", "Go", "Rust", "Swift",
        "Kotlin", "Object-Oriented Programming", "Data Structures", "Algorithms",
        "Git", "Docker", "Kubernetes", "AWS", "Azure", "Google Cloud",
        "Microservices", "Agile", "Scrum", "CI/CD", "Testing", "Debugging"
    ],
    "DevOps Engineer": [
        "Docker", "Kubernetes", "Jenkins", "GitLab CI", "CircleCI", "AWS",
        "Azure", "Google Cloud", "Terraform", "Ansible", "Puppet", "Chef",
        "Linux", "Bash", "Python", "Monitoring", "Logging", "Networking",
        "Security", "CI/CD", "Microservices", "Infrastructure as Code"
    ],
    "Mobile Developer": [
        "React Native", "Flutter", "Swift", "Kotlin", "Java", "Objective-C",
        "iOS", "Android", "Mobile Development", "Firebase", "REST API",
        "Git", "Agile", "UI/UX", "Xcode", "Android Studio", "Mobile UI"
    ],
    "Product Manager": [
        "Product Management", "Agile", "Scrum", "User Research", "Data Analysis",
        "Market Research", "Roadmapping", "Stakeholder Management", "Analytics",
        "A/B Testing", "SQL", "Excel", "Communication", "Leadership",
        "Strategy", "Business Analysis", "Project Management"
    ]
}

# Sample training data for role prediction
TRAINING_DATA = [
    ("Experienced web developer with expertise in React Node.js and JavaScript", "Web Developer"),
    ("Data scientist skilled in Python machine learning TensorFlow and data analysis", "Data Scientist"),
    ("Software engineer with strong knowledge of Java C++ algorithms and system design", "Software Engineer"),
    ("DevOps engineer specializing in Docker Kubernetes cloud infrastructure", "DevOps Engineer"),
    ("Mobile developer creating iOS and Android apps with React Native and Flutter", "Mobile Developer"),
    ("Product manager with experience in agile methodologies and stakeholder management", "Product Manager"),
    ("Full stack developer proficient in Python Django JavaScript and cloud services", "Web Developer"),
    ("Machine learning engineer with expertise in deep learning PyTorch and neural networks", "Data Scientist"),
    ("Senior software engineer with experience in microservices distributed systems", "Software Engineer"),
    ("Cloud engineer with AWS Azure and infrastructure as code expertise", "DevOps Engineer"),
]

# Initialize and train the role prediction model
def train_role_model():
    texts, roles = zip(*TRAINING_DATA)
    model = Pipeline([
        ('tfidf', TfidfVectorizer(max_features=1000, stop_words='english')),
        ('classifier', MultinomialNB())
    ])
    model.fit(texts, roles)
    return model

role_model = train_role_model()

def extract_keywords(text):
    """Extract keywords from resume text using spaCy"""
    doc = nlp(text.lower())
    
    # Extract entities and important tokens
    keywords = set()
    
    # Add named entities
    for ent in doc.ents:
        if ent.label_ in ["ORG", "PRODUCT", "TECHNOLOGY", "SKILL"]:
            keywords.add(ent.text.lower())
    
    # Add technical terms and skills
    technical_terms = []
    for token in doc:
        if (token.pos_ in ["NOUN", "PROPN"] and 
            not token.is_stop and 
            not token.is_punct and 
            len(token.text) > 2):
            technical_terms.append(token.text.lower())
    
    keywords.update(technical_terms)
    
    return list(keywords)

def calculate_ats_score(keywords, job_role="Web Developer"):
    """Calculate ATS score based on keyword matching"""
    if job_role not in JOB_ROLES_SKILLS:
        job_role = "Web Developer"
    
    required_skills = JOB_ROLES_SKILLS[job_role]
    required_skills_lower = [skill.lower() for skill in required_skills]
    keywords_lower = [kw.lower() for kw in keywords]
    
    # Find matching skills
    found_skills = []
    missing_skills = []
    
    for skill in required_skills_lower:
        found = False
        for keyword in keywords_lower:
            if skill in keyword or keyword in skill:
                found_skills.append(skill)
                found = True
                break
        if not found:
            missing_skills.append(skill)
    
    # Calculate score
    score = (len(found_skills) / len(required_skills)) * 100
    
    return round(score), found_skills, missing_skills

def generate_suggestions(missing_skills, score):
    """Generate improvement suggestions"""
    suggestions = []
    
    if score < 60:
        suggestions.append("Your resume needs significant improvement to pass ATS systems")
    elif score < 80:
        suggestions.append("Your resume is decent but could be optimized better")
    else:
        suggestions.append("Your resume is well-optimized for ATS systems")
    
    if missing_skills:
        suggestions.append(f"Consider adding these key skills: {', '.join(missing_skills[:5])}")
    
    suggestions.extend([
        "Use action verbs to describe your experience",
        "Quantify your achievements with numbers and metrics",
        "Tailor your resume for each job application",
        "Keep your resume format clean and simple"
    ])
    
    return suggestions

@app.route('/analyze', methods=['POST'])
def analyze_resume():
    try:
        data = request.get_json()
        text = data.get('text', '')
        
        if not text:
            return jsonify({'error': 'No text provided'}), 400
        
        # Extract keywords
        keywords = extract_keywords(text)
        
        # Try to detect the most likely job role based on keywords
        best_role = "Web Developer"
        max_matches = 0
        
        for role, skills in JOB_ROLES_SKILLS.items():
            matches = sum(1 for skill in skills if any(skill.lower() in kw.lower() for kw in keywords))
            if matches > max_matches:
                max_matches = matches
                best_role = role
        
        # Calculate ATS score
        score, found_skills, missing_skills = calculate_ats_score(keywords, best_role)
        
        # Generate suggestions
        suggestions = generate_suggestions(missing_skills, score)
        
        response = {
            'score': score,
            'skillsFound': found_skills,
            'skillsMissing': missing_skills,
            'suggestions': suggestions,
            'detectedRole': best_role,
            'keywords': keywords[:20]  # Return top 20 keywords
        }
        
        return jsonify(response)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/predict-role', methods=['POST'])
def predict_role():
    try:
        data = request.get_json()
        text = data.get('text', '')
        
        if not text:
            return jsonify({'error': 'No text provided'}), 400
        
        # Predict role using trained model
        predicted_role = role_model.predict([text])[0]
        
        # Get prediction probabilities
        probabilities = role_model.predict_proba([text])[0]
        classes = role_model.classes_
        
        # Create confidence scores
        confidence_scores = {}
        for i, role_class in enumerate(classes):
            confidence_scores[role_class] = float(probabilities[i])
        
        response = {
            'predictedRole': predicted_role,
            'confidence': float(max(probabilities)),
            'allProbabilities': confidence_scores
        }
        
        return jsonify(response)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'service': 'Resume AI Analyzer'})

if __name__ == '__main__':
    print("Starting Resume AI Analyzer Service...")
    print("Available endpoints:")
    print("  POST /analyze - Analyze resume text")
    print("  POST /predict-role - Predict job role")
    print("  GET /health - Health check")
    app.run(host='0.0.0.0', port=5000, debug=True)

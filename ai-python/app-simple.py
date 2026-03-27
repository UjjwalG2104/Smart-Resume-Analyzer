from flask import Flask, request, jsonify
from flask_cors import CORS
import re
import json

app = Flask(__name__)
CORS(app)

# Simplified job role skills database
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

def extract_keywords(text):
    """Extract keywords from resume text using simple pattern matching"""
    # Convert to lowercase and split into words
    words = text.lower()
    
    # Find common technical terms and skills
    keywords = set()
    
    # Check for each skill in our database
    for role, skills in JOB_ROLES_SKILLS.items():
        for skill in skills:
            if skill.lower() in words:
                keywords.add(skill)
    
    # Also extract common words that might be skills
    common_skills = [
        "python", "java", "javascript", "react", "node", "sql", "html", "css",
        "aws", "docker", "git", "linux", "mongodb", "mysql", "api", "rest",
        "machine learning", "data science", "web development", "software development"
    ]
    
    for skill in common_skills:
        if skill in words:
            keywords.add(skill.title())
    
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

def predict_role_simple(text):
    """Simple role prediction based on keyword matching"""
    text_lower = text.lower()
    role_scores = {}
    
    for role, skills in JOB_ROLES_SKILLS.items():
        score = 0
        for skill in skills:
            if skill.lower() in text_lower:
                score += 1
        role_scores[role] = score
    
    # Return the role with the highest score
    if role_scores:
        best_role = max(role_scores, key=role_scores.get)
        if role_scores[best_role] > 0:
            return best_role
    
    return "General Professional"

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
        best_role = predict_role_simple(text)
        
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
        
        # Predict role using simple keyword matching
        predicted_role = predict_role_simple(text)
        
        response = {
            'predictedRole': predicted_role,
            'confidence': 0.75,  # Fixed confidence for simple version
            'allProbabilities': {predicted_role: 0.75}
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

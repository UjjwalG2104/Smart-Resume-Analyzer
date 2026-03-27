from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import json
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Mock user database
users = {
    "john.doe@example.com": {
        "id": "1",
        "name": "John Doe",
        "email": "john.doe@example.com",
        "password": "password123"
    }
}

# Mock analysis storage
analyses = []

@app.route('/')
def serve_frontend():
    return send_from_directory('../frontend', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('../frontend', path)

@app.route('/api/auth/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        email = data.get('email')
        name = data.get('name')
        password = data.get('password')
        
        if email in users:
            return jsonify({'error': 'Email already exists'}), 400
        
        # Create new user
        user_id = str(len(users) + 1)
        users[email] = {
            "id": user_id,
            "name": name,
            "email": email,
            "password": password
        }
        
        # Mock JWT token
        token = "mock-jwt-token-" + user_id
        
        return jsonify({
            'token': token,
            'user': {
                'id': user_id,
                'name': name,
                'email': email
            }
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        
        if email not in users or users[email]['password'] != password:
            return jsonify({'error': 'Invalid credentials'}), 400
        
        user = users[email]
        token = "mock-jwt-token-" + user['id']
        
        return jsonify({
            'token': token,
            'user': {
                'id': user['id'],
                'name': user['name'],
                'email': user['email']
            }
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/resume/upload', methods=['POST'])
def upload_resume():
    try:
        # Get form data
        user_id = request.form.get('userId')
        file = request.files.get('file')
        
        if not file:
            return jsonify({'error': 'No file provided'}), 400
        
        # Read file content (mock processing)
        file_content = file.read().decode('utf-8', errors='ignore')
        
        # Mock analysis result
        analysis = {
            'id': str(len(analyses) + 1),
            'score': 78,
            'skillsFound': ['JavaScript', 'React', 'Node.js', 'HTML', 'CSS', 'Python'],
            'skillsMissing': ['TypeScript', 'GraphQL', 'Docker'],
            'suggestions': [
                'Consider adding TypeScript to your skill set',
                'Include more information about your work experience',
                'Add quantifiable achievements to your resume',
                'Your resume is well-optimized for ATS systems'
            ],
            'predictedRole': 'Web Developer',
            'date': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        }
        
        analyses.append({
            'userId': user_id,
            'analysis': analysis
        })
        
        return jsonify(analysis)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/resume/analysis/<user_id>', methods=['GET'])
def get_analysis_history(user_id):
    try:
        user_analyses = [a['analysis'] for a in analyses if a['userId'] == user_id]
        return jsonify(user_analyses)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/resume/analysis/detail/<analysis_id>', methods=['GET'])
def get_analysis_detail(analysis_id):
    try:
        for a in analyses:
            if a['analysis']['id'] == analysis_id:
                return jsonify(a['analysis'])
        return jsonify({'error': 'Analysis not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'service': 'Resume Backend API'})

@app.route('/health', methods=['GET'])
def health_check_simple():
    return jsonify({'status': 'healthy', 'service': 'Resume Backend API'})

if __name__ == '__main__':
    print("Starting Mock Backend Server...")
    print("Available endpoints:")
    print("  POST /api/auth/register - User registration")
    print("  POST /api/auth/login - User login")
    print("  POST /api/resume/upload - Upload and analyze resume")
    print("  GET /api/resume/analysis/<userId> - Get analysis history")
    print("  GET /api/resume/analysis/detail/<analysisId> - Get analysis detail")
    print("  GET / - Frontend application")
    print("  GET /api/health - Health check")
    app.run(host='0.0.0.0', port=8081, debug=True)

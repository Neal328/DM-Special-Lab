"""
Smart Resume-Job Matcher System - Backend API
Handles document analysis and returns JSON responses
"""

from flask import Flask, request, jsonify
from flask_cors import CORS  # ← IMPORTANT: Import CORS
import os
from werkzeug.utils import secure_filename
from analyzer import ResumeJobAnalyzer

app = Flask(__name__)
CORS(app)  # ← IMPORTANT: Enable CORS for React frontend

app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max
app.config['ALLOWED_EXTENSIONS'] = {'txt', 'pdf', 'docx'}

# Create upload directory if it doesn't exist
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# Initialize analyzer
analyzer = ResumeJobAnalyzer()


def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']


@app.route('/analyze', methods=['POST'])
def analyze():
    """
    Main analysis endpoint
    Accepts: 1 job description + multiple resumes
    Returns: JSON with ranked results and recommendations
    """
    try:
        # Get job description
        if 'job_description' not in request.files:
            return jsonify({'error': 'No job description provided'}), 400
        
        job_file = request.files['job_description']
        if job_file.filename == '':
            return jsonify({'error': 'No job description selected'}), 400
        
        if not allowed_file(job_file.filename):
            return jsonify({'error': 'Invalid job description file type'}), 400
        
        # Get resumes
        if 'resumes' not in request.files:
            return jsonify({'error': 'No resumes provided'}), 400
        
        resume_files = request.files.getlist('resumes')
        if not resume_files or all(f.filename == '' for f in resume_files):
            return jsonify({'error': 'No resumes selected'}), 400
        
        # Save job description
        job_filename = secure_filename(job_file.filename)
        job_path = os.path.join(app.config['UPLOAD_FOLDER'], job_filename)
        job_file.save(job_path)
        
        # Save resumes
        resume_paths = []
        resume_names = []
        for resume in resume_files:
            if resume and allowed_file(resume.filename):
                filename = secure_filename(resume.filename)
                filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
                resume.save(filepath)
                resume_paths.append(filepath)
                resume_names.append(filename)
        
        if not resume_paths:
            return jsonify({'error': 'No valid resume files'}), 400
        
        # Perform intelligent analysis
        results = analyzer.analyze_resumes(job_path, resume_paths, resume_names)
        
        # Clean up uploaded files
        os.remove(job_path)
        for path in resume_paths:
            os.remove(path)
        
        return jsonify(results)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'ok', 'message': 'Backend is running'})


if __name__ == '__main__':
    print("=" * 60)
    print("Smart Resume-Job Matcher - Backend API")
    print("=" * 60)
    print("Starting server on http://localhost:5000")
    print("Press CTRL+C to quit")
    print("=" * 60)
    app.run(debug=True, host='0.0.0.0', port=5000)
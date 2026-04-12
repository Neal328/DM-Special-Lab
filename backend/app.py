"""
Smart Resume-Job Matcher System - Backend API
Handles document analysis and returns JSON responses
"""

from flask import Flask, request, jsonify
from flask_cors import CORS  # ← IMPORTANT: Import CORS
import os
import uuid
from werkzeug.utils import secure_filename
from analyzer import ResumeJobAnalyzer
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()
if os.environ.get("GEMINI_API_KEY"):
    genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))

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
        
        # Save job description with unique name
        job_filename = f"{uuid.uuid4()}_{secure_filename(job_file.filename)}"
        job_path = os.path.join(app.config['UPLOAD_FOLDER'], job_filename)
        job_file.save(job_path)
        
        # Save resumes
        resume_paths = []
        resume_names = []
        for resume in resume_files:
            if resume and allowed_file(resume.filename):
                filename = f"{uuid.uuid4()}_{secure_filename(resume.filename)}"
                filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
                resume.save(filepath)
                resume_paths.append(filepath)
                resume_names.append(resume.filename)  # Use original name for display
        
        if not resume_paths:
            return jsonify({'error': 'No valid resume files'}), 400
        
        # Perform intelligent analysis
        results = analyzer.analyze_resumes(job_path, resume_paths, resume_names)
        
        # Clean up uploaded files (safe deletion)
        files_to_remove = set([job_path] + resume_paths)
        for path in files_to_remove:
            try:
                if os.path.exists(path):
                    os.remove(path)
            except Exception as e:
                print(f"Error deleting secondary file {path}: {e}")
        
        return jsonify(results)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/format-text', methods=['POST'])
def format_text():
    """Formats raw OCR text into structured format using Gemini AI."""
    try:
        data = request.json
        raw_text = data.get('text', '')
        if not raw_text:
            return jsonify({'error': 'No text provided'}), 400
            
        if not os.environ.get("GEMINI_API_KEY"):
            return jsonify({'error': 'GEMINI_API_KEY not configured on server'}), 500

        model = genai.GenerativeModel('gemini-2.5-flash')
        prompt = f"""Please format the following raw OCR text into this specific layout exactly. If information is missing, just omit that field. Do not include markdown code block syntax (like ```) in your output, just plain text.

Name: [Name]
Email: [Email]
Title: [Title]

Professional Summary:
[Summary]

Experience:
- [Company] ([Dates]): [Title]. [Description]

Skills:
[Skills]

Education:
[Education]

Raw Text:
{raw_text}"""
        
        response = model.generate_content(prompt)
        formatted_text = response.text.strip()
        
        return jsonify({'formatted_text': formatted_text})
        
    except Exception as e:
        print(f"ERROR in /format-text: {str(e)}")
        import traceback
        traceback.print_exc()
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
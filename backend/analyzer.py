"""
ResumeJobAnalyzer - Intelligent Document Analysis Engine

This module implements the ML/AI logic for document analysis:
1. TF-IDF vectorization (foundation)
2. Multi-factor analysis (enhancement)
3. Intelligent recommendation generation
"""

import re
import math
from collections import Counter, defaultdict
from document_parser import DocumentParser


class ResumeJobAnalyzer:
    """
    Intelligent Resume-Job Matching System
    
    Goes beyond basic cosine similarity by:
    - Analyzing multiple dimensions (skills, experience, education)
    - Applying weighted scoring
    - Generating human-readable recommendations
    """
    
    def __init__(self):
        self.parser = DocumentParser()
        
        # Domain knowledge: Important keywords for resume analysis
        self.skill_keywords = {
            'programming': ['python', 'java', 'javascript', 'c++', 'sql', 'html', 'css', 
                          'react', 'node', 'django', 'flask', 'spring', 'angular'],
            'data': ['data', 'analytics', 'visualization', 'tableau', 'powerbi', 
                    'statistics', 'machine learning', 'ml', 'ai', 'deep learning'],
            'soft_skills': ['leadership', 'communication', 'teamwork', 'management', 
                          'agile', 'scrum', 'collaboration', 'presentation'],
            'tools': ['git', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 
                     'jenkins', 'jira', 'confluence']
        }
        
        self.experience_keywords = {
            'senior': ['senior', 'lead', 'principal', 'architect', 'director', 'manager'],
            'mid': ['mid-level', 'intermediate', '3-5 years', '4-6 years'],
            'junior': ['junior', 'entry', 'associate', 'graduate', 'fresher']
        }
        
        self.education_keywords = {
            'phd': ['phd', 'ph.d', 'doctorate', 'doctoral'],
            'masters': ['masters', 'master', 'm.s', 'mba', 'msc', 'm.sc'],
            'bachelors': ['bachelors', 'bachelor', 'b.s', 'bsc', 'b.sc', 'b.tech', 'b.e']
        }
    
    def analyze_resumes(self, job_path, resume_paths, resume_names):
        """
        Main analysis function
        
        Returns comprehensive analysis with rankings and recommendations
        """
        # Parse documents
        job_text = self.parser.parse_document(job_path)
        resume_texts = [self.parser.parse_document(path) for path in resume_paths]
        
        # Remove Personal Identifiable Information (PII constraints)
        job_text = self._remove_pii(job_text)
        resume_texts = [self._remove_pii(text) for text in resume_texts]
        
        # Combine all documents for TF-IDF calculation
        all_documents = [job_text] + resume_texts
        
        # Build TF-IDF vectors
        tfidf_vectors = self._build_tfidf_vectors(all_documents)
        job_vector = tfidf_vectors[0]
        resume_vectors = tfidf_vectors[1:]
        
        # Analyze each resume
        results = []
        for i, (resume_name, resume_text, resume_vector) in enumerate(
            zip(resume_names, resume_texts, resume_vectors)
        ):
            analysis = self._analyze_single_resume(
                job_text, resume_text, job_vector, resume_vector, resume_name
            )
            results.append(analysis)
        
        # Rank by overall score
        results.sort(key=lambda x: x['overall_score'], reverse=True)
        
        # Add rankings
        for rank, result in enumerate(results, 1):
            result['rank'] = rank
        
        # Generate summary insights
        summary = self._generate_summary(results)
        
        return {
            'results': results,
            'summary': summary
        }
    
    def _build_tfidf_vectors(self, documents):
        """
        Build TF-IDF vectors for all documents
        
        TF-IDF = Term Frequency × Inverse Document Frequency
        - TF: How often a term appears in a document
        - IDF: How rare a term is across all documents
        - High TF-IDF = Important word in this specific document
        """
        # Preprocess and tokenize
        processed_docs = [self._preprocess(doc) for doc in documents]
        
        # Build vocabulary (all unique terms)
        vocabulary = set()
        for doc in processed_docs:
            vocabulary.update(doc)
        vocabulary = sorted(vocabulary)
        
        # Calculate Document Frequency (DF) for each term
        df = defaultdict(int)
        for doc in processed_docs:
            unique_terms = set(doc)
            for term in unique_terms:
                df[term] += 1
        
        # Calculate IDF for each term
        num_docs = len(documents)
        idf = {}
        for term in vocabulary:
            idf[term] = math.log(num_docs / (df[term] + 1))
        
        # Build TF-IDF vectors
        vectors = []
        for doc in processed_docs:
            term_freq = Counter(doc)
            doc_length = len(doc)
            
            vector = {}
            for term in vocabulary:
                tf = term_freq[term] / doc_length if doc_length > 0 else 0
                vector[term] = tf * idf[term]
            
            vectors.append(vector)
        
        return vectors
    
    def _remove_pii(self, text):
        """
        Constraint: Removes Personal Identifiable Information (PII) such as emails, 
        phone numbers, URLs, and names from the text to prevent them from skewing the algorithmic analysis.
        """
        if not isinstance(text, str):
            return ""
            
        # Remove Emails
        text = re.sub(r'\S+@\S+\.\S+', ' ', text)
        
        # Remove URLs (LinkedIn, Portfolio links, etc.)
        text = re.sub(r'https?://\S+|www\.\S+', ' ', text)
        
        # Remove Phone Numbers (e.g., +63 912 345 6789, (123) 456-7890, 123-456-7890)
        text = re.sub(r'\(?\+?[0-9]*\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}', ' ', text)
        text = re.sub(r'\+?[\d\s\-\(\)]{10,20}', ' ', text)
        
        # Remove Names (simple heuristic: 2-3 capitalized words on a single line, typical for resume headers)
        text = re.sub(r'(?m)^[A-Z][a-z]+\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?$', ' ', text)
        text = re.sub(r'(?m)^Name:\s*[A-Z][a-z]+\s+[A-Z][a-z]+.*$', ' ', text, flags=re.IGNORECASE)
        
        return text

    def _preprocess(self, text):
        """
        Preprocess text: lowercase, remove punctuation, tokenize
        """
        text = text.lower()
        text = re.sub(r'[^a-z0-9\s.+#-]', ' ', text)
        tokens = text.split()
        
        # Remove very short tokens and common stop words
        stop_words = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 
                     'to', 'for', 'of', 'with', 'by', 'from', 'as', 'is', 'was', 
                     'are', 'were', 'been', 'be', 'have', 'has', 'had', 'do', 
                     'does', 'did', 'will', 'would', 'could', 'should'}
        
        tokens = [t for t in tokens if len(t) > 2 and t not in stop_words]
        
        return tokens
    
    def _cosine_similarity(self, vec1, vec2):
        """
        Calculate cosine similarity between two TF-IDF vectors
        
        Cosine Similarity = (A · B) / (||A|| × ||B||)
        - Measures the angle between two vectors
        - Range: 0 (completely different) to 1 (identical)
        """
        # Dot product
        dot_product = sum(vec1.get(term, 0) * vec2.get(term, 0) 
                         for term in set(vec1.keys()) | set(vec2.keys()))
        
        # Magnitudes
        magnitude1 = math.sqrt(sum(val ** 2 for val in vec1.values()))
        magnitude2 = math.sqrt(sum(val ** 2 for val in vec2.values()))
        
        if magnitude1 == 0 or magnitude2 == 0:
            return 0.0
        
        return dot_product / (magnitude1 * magnitude2)
    
    def _analyze_single_resume(self, job_text, resume_text, job_vector, resume_vector, resume_name):
        """
        Perform multi-factor analysis on a single resume
        
        This is where we go BEYOND basic cosine similarity
        """
        # Factor 1: Overall Content Similarity (TF-IDF baseline)
        content_similarity = self._cosine_similarity(job_vector, resume_vector)
        
        # Factor 2: Skills Match
        skills_score, matched_skills, missing_skills = self._analyze_skills(
            job_text, resume_text
        )
        
        # Factor 3: Experience Level Match
        experience_score, experience_match = self._analyze_experience(
            job_text, resume_text
        )
        
        # Factor 4: Education Match
        education_score, education_match = self._analyze_education(
            job_text, resume_text
        )
        
        # Weighted Overall Score
        # Skills are most important (40%), then content (30%), experience (20%), education (10%)
        overall_score = (
            0.30 * content_similarity +
            0.40 * skills_score +
            0.20 * experience_score +
            0.10 * education_score
        )
        
        # Generate intelligent recommendation
        recommendation = self._generate_recommendation(
            overall_score, content_similarity, skills_score, 
            experience_score, education_score, matched_skills, missing_skills
        )
        
        # Determine hiring decision
        decision = self._make_decision(overall_score)
        
        return {
            'resume_name': resume_name,
            'overall_score': round(overall_score * 100, 2),
            'content_similarity': round(content_similarity * 100, 2),
            'skills_score': round(skills_score * 100, 2),
            'experience_score': round(experience_score * 100, 2),
            'education_score': round(education_score * 100, 2),
            'matched_skills': matched_skills,
            'missing_skills': missing_skills,
            'experience_match': experience_match,
            'education_match': education_match,
            'recommendation': recommendation,
            'decision': decision
        }
    
    def _analyze_skills(self, job_text, resume_text):
        """
        Intelligent skills matching
        
        Extracts and compares technical and soft skills
        """
        job_lower = job_text.lower()
        resume_lower = resume_text.lower()
        
        # Extract all skill keywords from job description
        required_skills = []
        for category, keywords in self.skill_keywords.items():
            for keyword in keywords:
                # Use regex with lookarounds instead of \b to properly match keywords 
                # ending in special chars (like c++) and avoid partial word matches 
                # (e.g., matching 'ai' in 'email' or 'git' in 'digital')
                pattern = r'(?<!\w)' + re.escape(keyword) + r'(?!\w)'
                if re.search(pattern, job_lower):
                    required_skills.append(keyword)
        
        # Check which skills the resume has
        matched_skills = []
        missing_skills = []
        
        for skill in required_skills:
            pattern = r'(?<!\w)' + re.escape(skill) + r'(?!\w)'
            if re.search(pattern, resume_lower):
                matched_skills.append(skill)
            else:
                missing_skills.append(skill)
        
        # Calculate skills match score
        if len(required_skills) == 0:
            skills_score = 0.5  # Neutral if no specific skills mentioned
        else:
            skills_score = len(matched_skills) / len(required_skills)
        
        return skills_score, matched_skills, missing_skills
    
    def _analyze_experience(self, job_text, resume_text):
        """
        Analyze experience level compatibility
        """
        job_lower = job_text.lower()
        resume_lower = resume_text.lower()
        
        # Determine required experience level
        job_level = None
        for level, keywords in self.experience_keywords.items():
            if any(kw in job_lower for kw in keywords):
                job_level = level
                break
        
        # Determine resume experience level
        resume_level = None
        for level, keywords in self.experience_keywords.items():
            if any(kw in resume_lower for kw in keywords):
                resume_level = level
                break
        
        # Score based on match
        if job_level is None or resume_level is None:
            return 0.5, "Experience level not clearly specified"
        
        if job_level == resume_level:
            return 1.0, f"Perfect match: {resume_level.capitalize()} level"
        elif (job_level == 'mid' and resume_level == 'senior') or \
             (job_level == 'senior' and resume_level == 'mid'):
            return 0.8, f"Good fit: {resume_level.capitalize()} candidate for {job_level} role"
        else:
            return 0.4, f"Potential mismatch: {resume_level.capitalize()} candidate for {job_level} role"
    
    def _analyze_education(self, job_text, resume_text):
        """
        Analyze education level compatibility
        """
        job_lower = job_text.lower()
        resume_lower = resume_text.lower()
        
        # Determine required education
        job_edu = None
        for level, keywords in self.education_keywords.items():
            if any(kw in job_lower for kw in keywords):
                job_edu = level
                break
        
        # Determine resume education
        resume_edu = None
        for level, keywords in self.education_keywords.items():
            if any(kw in resume_lower for kw in keywords):
                resume_edu = level
                break
        
        # Score based on match
        if job_edu is None or resume_edu is None:
            return 0.5, "Education requirements not clearly specified"
        
        edu_hierarchy = {'bachelors': 1, 'masters': 2, 'phd': 3}
        
        if resume_edu == job_edu:
            return 1.0, f"Perfect match: {resume_edu.capitalize()} degree"
        elif edu_hierarchy.get(resume_edu, 0) > edu_hierarchy.get(job_edu, 0):
            return 0.9, f"Exceeds requirements: {resume_edu.capitalize()} degree for {job_edu} requirement"
        else:
            return 0.6, f"Below requirements: {resume_edu.capitalize()} degree for {job_edu} requirement"
    
    def _generate_recommendation(self, overall_score, content_sim, skills_score, 
                                 exp_score, edu_score, matched_skills, missing_skills):
        """
        Generate human-readable recommendation
        
        This is the "intelligent interpretation" that goes beyond numbers
        """
        recommendation = []
        
        # Overall assessment
        if overall_score >= 0.75:
            recommendation.append("🌟 **Strong Candidate** - This resume shows excellent alignment with the job requirements.")
        elif overall_score >= 0.60:
            recommendation.append("✅ **Good Candidate** - This resume demonstrates solid fit for the position.")
        elif overall_score >= 0.45:
            recommendation.append("⚠️ **Moderate Fit** - This candidate shows potential but has some gaps.")
        else:
            recommendation.append("❌ **Weak Match** - This resume has significant misalignment with job requirements.")
        
        # Skills analysis
        if skills_score >= 0.7:
            recommendation.append(f"Strong technical fit with {len(matched_skills)} matching skills.")
        elif skills_score >= 0.4:
            recommendation.append(f"Partial skills match. Has {len(matched_skills)} required skills but missing {len(missing_skills)} key competencies.")
        else:
            recommendation.append(f"Skills gap detected. Missing {len(missing_skills)} critical skills.")
        
        # Content relevance
        if content_sim >= 0.6:
            recommendation.append("Resume content strongly aligns with job description language.")
        elif content_sim >= 0.3:
            recommendation.append("Resume shows moderate relevance to the position.")
        else:
            recommendation.append("Resume content has limited overlap with job requirements.")
        
        return " ".join(recommendation)
    
    def _make_decision(self, overall_score):
        """
        Make hiring decision based on overall score
        """
        if overall_score >= 0.75:
            return "RECOMMEND FOR INTERVIEW"
        elif overall_score >= 0.60:
            return "CONSIDER FOR INTERVIEW"
        elif overall_score >= 0.45:
            return "SECOND ROUND REVIEW"
        else:
            return "NOT RECOMMENDED"
    
    def _generate_summary(self, results):
        """
        Generate overall summary of the analysis
        """
        total = len(results)
        recommend = sum(1 for r in results if r['decision'] == 'RECOMMEND FOR INTERVIEW')
        consider = sum(1 for r in results if r['decision'] == 'CONSIDER FOR INTERVIEW')
        
        avg_score = sum(r['overall_score'] for r in results) / total if total > 0 else 0
        
        summary = {
            'total_resumes': total,
            'recommended': recommend,
            'consider': consider,
            'average_score': round(avg_score, 2),
            'top_candidate': results[0]['resume_name'] if results else None
        }
        
        return summary
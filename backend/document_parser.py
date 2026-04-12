"""
DocumentParser - Multi-format document reader

Handles extraction of text from:
- .txt files
- .pdf files
- .docx files
"""

import os


class DocumentParser:
    """Parse various document formats and extract text"""
    
    def parse_document(self, filepath):
        """
        Main parsing function - routes to appropriate parser based on extension
        """
        _, ext = os.path.splitext(filepath)
        ext = ext.lower()
        
        if ext == '.txt':
            return self._parse_txt(filepath)
        elif ext == '.pdf':
            return self._parse_pdf(filepath)
        elif ext == '.docx':
            return self._parse_docx(filepath)
        else:
            raise ValueError(f"Unsupported file format: {ext}")
    
    def _parse_txt(self, filepath):
        """Parse plain text files"""
        with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
            return f.read()
    
    def _parse_pdf(self, filepath):
        """
        Parse PDF files using PyPDF2
        """
        try:
            import PyPDF2
            
            text = []
            with open(filepath, 'rb') as f:
                pdf_reader = PyPDF2.PdfReader(f)
                for page in pdf_reader.pages:
                    text.append(page.extract_text())
            
            return '\n'.join(text)
        
        except ImportError:
            raise ImportError("PyPDF2 is required for PDF parsing. Install with: pip install PyPDF2")
    
    def _parse_docx(self, filepath):
        """
        Parse DOCX files using python-docx
        """
        try:
            from docx import Document
            
            doc = Document(filepath)
            text = []
            
            for paragraph in doc.paragraphs:
                text.append(paragraph.text)
            
            return '\n'.join(text)
        
        except ImportError:
            raise ImportError("python-docx is required for DOCX parsing. Install with: pip install python-docx")
import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import Tesseract from 'tesseract.js';
import axios from 'axios';
import OcrModal from './OcrModal';

const UploadCard = styled.div`
  background: #ffffff;
  border-radius: 16px;
  padding: 2.5rem;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
  border: 1px solid #e2e8f0;

  @media (max-width: 768px) {
    padding: 1.5rem;
  }
`;

const ErrorMessage = styled.div`
  background: #fee2e2;
  border: 1px solid #ef4444;
  color: #991b1b;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9375rem;

  svg {
    flex-shrink: 0;
  }
`;

const UploadBox = styled.div`
  background: ${props => props.isDragActive ? '#fafbff' : '#f8fafc'};
  border: 2px dashed ${props => props.isDragActive ? '#6366f1' : '#cbd5e1'};
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 1.5rem;
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  overflow: hidden;

  &:hover {
    border-color: #6366f1;
    background: #fafbff;
  }

  &.has-file {
    border-color: #10b981;
    border-style: solid;
    background: #f0fdf4;
  }

  @media (max-width: 768px) {
    padding: 1.5rem;
  }
`;

const OcrLoadingOverlay = styled.div`
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(255, 255, 255, 0.95);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 10;
  gap: 1rem;
`;

const SpinnerWrapper = styled.div`
  width: 40px;
  height: 40px;
  border: 4px solid #e0e7ff;
  border-top-color: #6366f1;
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

const UploadLabel = styled.label`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
`;

const UploadIcon = styled.div`
  color: #6366f1;
  opacity: 0.8;
  transition: all 0.3s ease;
  ${props => props.isDragActive && `
    transform: scale(1.1);
    opacity: 1;
  `}
`;

const UploadTitle = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
`;

const UploadSubtitle = styled.p`
  font-size: 0.875rem;
  color: #94a3b8;
  margin: 0;
`;

const FilePreview = styled.div`
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  background: white;
  border-radius: 8px;
  font-size: 0.875rem;
  color: #10b981;
  font-weight: 500;
  display: ${props => props.show ? 'block' : 'none'};
  border: 1px solid #10b981;
`;

const AnalyzeBtn = styled.button`
  width: 100%;
  padding: 1rem 1.5rem;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(99, 102, 241, 0.4);
  }

  &:active:not(:disabled) {
    transform: translateY(0);
  }

  &:disabled {
    background: #e2e8f0;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
    opacity: 0.6;
  }
`;

const UploadSection = ({ onAnalyze, error }) => {
  const [jobFile, setJobFile] = useState(null);
  const [resumeFiles, setResumeFiles] = useState([]);
  const [jobFileName, setJobFileName] = useState('');
  const [resumeFileNames, setResumeFileNames] = useState('');

  // OCR/Queue State
  const [ocrQueue, setOcrQueue] = useState([]);
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalText, setModalText] = useState('');
  const [currentOcrItem, setCurrentOcrItem] = useState(null);

  // Drag State
  const [jobDragActive, setJobDragActive] = useState(false);
  const [resumeDragActive, setResumeDragActive] = useState(false);

  // Process OCR Queue
  useEffect(() => {
    const processNextOcr = async () => {
      if (ocrQueue.length > 0 && !isOcrProcessing && !modalOpen) {
        const item = ocrQueue[0];
        setIsOcrProcessing(true);
        setCurrentOcrItem(item);
        setOcrProgress(0);

        try {
          const worker = await Tesseract.createWorker('eng', 1, {
            logger: m => {
              if (m.status === 'recognizing text') {
                setOcrProgress(Math.round(m.progress * 100));
              }
            }
          });
          
          await worker.setParameters({
            preserve_interword_spaces: '1',
          });

          const result = await worker.recognize(item.file);
          await worker.terminate();
          
          setOcrProgress("Formatting with AI...");
          
          let finalFormattedText = result.data.text;
          try {
            const aiResponse = await axios.post('http://localhost:5000/format-text', { text: result.data.text });
            if (aiResponse.data && aiResponse.data.formatted_text) {
              finalFormattedText = aiResponse.data.formatted_text;
            }
          } catch (formatErr) {
            console.error("AI Formatting Error, falling back to raw OCR:", formatErr);
            alert("Google AI Formatting Failed (Likely a Free-Tier Rate Limit). Showing raw text instead.");
          }
          
          setModalText(finalFormattedText);
          setModalOpen(true);
          setIsOcrProcessing(false);
        } catch (error) {
          console.error("OCR Error:", error);
          alert("Failed to read image text.");
          setIsOcrProcessing(false);
          setOcrQueue(prev => prev.slice(1));
        }
      }
    };
    processNextOcr();
  }, [ocrQueue, isOcrProcessing, modalOpen]);

  // Update resume names
  useEffect(() => {
    if (resumeFiles.length > 0) {
      const names = resumeFiles.map(f => f.name).join(', ');
      setResumeFileNames(`${resumeFiles.length} file(s): ${names}`);
    } else {
      setResumeFileNames('');
    }
  }, [resumeFiles]);

  const isImage = (file) => file.type.startsWith('image/');

  const handleJobFile = (file) => {
    if (!file) return;
    if (isImage(file)) {
      setOcrQueue(prev => [...prev, { type: 'job', file, originalName: file.name }]);
    } else {
      setJobFile(file);
      setJobFileName(file.name);
    }
  };

  const handleResumeFiles = (filesList) => {
    if (!filesList || filesList.length === 0) return;
    const files = Array.from(filesList);
    
    const docs = files.filter(f => !isImage(f));
    const images = files.filter(f => isImage(f));

    if (docs.length > 0) {
      setResumeFiles(prev => [...prev, ...docs]);
    }
    
    if (images.length > 0) {
      const newQueueItems = images.map(file => ({ type: 'resume', file, originalName: file.name }));
      setOcrQueue(prev => [...prev, ...newQueueItems]);
    }
  };

  const handleJobFileChange = (e) => handleJobFile(e.target.files[0]);
  const handleResumeFilesChange = (e) => handleResumeFiles(e.target.files);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (jobFile && resumeFiles.length > 0) {
      onAnalyze(jobFile, resumeFiles);
    }
  };

  const handleOcrSave = (editedText) => {
    const blob = new Blob([editedText], { type: 'text/plain' });
    const originalNameNoExt = currentOcrItem.originalName.replace(/\.[^/.]+$/, "");
    const txtFile = new File([blob], `${originalNameNoExt}.txt`, { type: 'text/plain' });

    if (currentOcrItem.type === 'job') {
      setJobFile(txtFile);
      setJobFileName(txtFile.name);
    } else {
      setResumeFiles(prev => [...prev, txtFile]);
    }

    setModalOpen(false);
    setCurrentOcrItem(null);
    setOcrQueue(prev => prev.slice(1));
  };

  const handleOcrCancel = () => {
    setModalOpen(false);
    setCurrentOcrItem(null);
    setOcrQueue(prev => prev.slice(1));
  };

  const handleDrag = (e, setDragState) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragState(true);
    } else if (e.type === 'dragleave') {
      setDragState(false);
    }
  };

  const handleJobDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setJobDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleJobFile(e.dataTransfer.files[0]);
    }
  };

  const handleResumeDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setResumeDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleResumeFiles(e.dataTransfer.files);
    }
  };

  const isJobProcessing = isOcrProcessing && currentOcrItem?.type === 'job';
  const isResumeProcessing = isOcrProcessing && currentOcrItem?.type === 'resume';

  return (
    <UploadCard>
      {error && (
        <ErrorMessage>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 8V12M12 16H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          {error}
        </ErrorMessage>
      )}

      <form onSubmit={handleSubmit}>
        <UploadBox 
          className={jobFile ? 'has-file' : ''}
          isDragActive={jobDragActive}
          onDragEnter={e => handleDrag(e, setJobDragActive)}
          onDragLeave={e => handleDrag(e, setJobDragActive)}
          onDragOver={e => handleDrag(e, setJobDragActive)}
          onDrop={handleJobDrop}
        >
          {isJobProcessing && (
            <OcrLoadingOverlay>
              <SpinnerWrapper />
              <div style={{ color: '#6366f1', fontWeight: 600 }}>
                {typeof ocrProgress === 'string' ? ocrProgress : `Scanning Image... ${ocrProgress}%`}
              </div>
            </OcrLoadingOverlay>
          )}
          <input
            type="file"
            id="jobDescription"
            accept=".txt,.pdf,.docx,image/*,.png,.jpg,.jpeg"
            onChange={handleJobFileChange}
            hidden
          />
          <UploadLabel htmlFor="jobDescription">
            <UploadIcon isDragActive={jobDragActive}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <path d="M9 12H15M9 16H15M17 21H7C5.89543 21 5 20.1046 5 19V5C5 3.89543 5.89543 3 7 3H12.5858C12.851 3 13.1054 3.10536 13.2929 3.29289L18.7071 8.70711C18.8946 8.89464 19 9.149 19 9.41421V19C19 20.1046 18.1046 21 17 21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </UploadIcon>
            <UploadTitle>Upload Job Description</UploadTitle>
            <UploadSubtitle>Drop files here or click to browse (PDF, DOC, TXT, JPG, PNG)</UploadSubtitle>
          </UploadLabel>
          <FilePreview show={!!jobFileName}>
            ✓ {jobFileName}
          </FilePreview>
        </UploadBox>

        <UploadBox 
          className={resumeFiles.length > 0 ? 'has-file' : ''}
          isDragActive={resumeDragActive}
          onDragEnter={e => handleDrag(e, setResumeDragActive)}
          onDragLeave={e => handleDrag(e, setResumeDragActive)}
          onDragOver={e => handleDrag(e, setResumeDragActive)}
          onDrop={handleResumeDrop}
        >
          {isResumeProcessing && (
            <OcrLoadingOverlay>
              <SpinnerWrapper />
              <div style={{ color: '#6366f1', fontWeight: 600 }}>
                {typeof ocrProgress === 'string' ? ocrProgress : `Scanning Resume... ${ocrProgress}%`}
              </div>
            </OcrLoadingOverlay>
          )}
          <input
            type="file"
            id="resumes"
            accept=".txt,.pdf,.docx,image/*,.png,.jpg,.jpeg"
            multiple
            onChange={handleResumeFilesChange}
            hidden
          />
          <UploadLabel htmlFor="resumes">
            <UploadIcon isDragActive={resumeDragActive}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <path d="M7 16V4M7 4L3 8M7 4L11 8M17 8V20M17 20L21 16M17 20L13 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </UploadIcon>
            <UploadTitle>Upload Resumes (Multiple Files)</UploadTitle>
            <UploadSubtitle>Drop files here or click to browse (PDF, DOC, TXT, JPG, PNG)</UploadSubtitle>
          </UploadLabel>
          <FilePreview show={!!resumeFileNames}>
            ✓ {resumeFileNames}
          </FilePreview>
        </UploadBox>

        <AnalyzeBtn type="submit" disabled={!jobFile || resumeFiles.length === 0 || ocrQueue.length > 0 || isOcrProcessing}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M13 10V3L4 14H11L11 21L20 10L13 10Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Analyze Resumes
        </AnalyzeBtn>
      </form>

      <OcrModal 
        isOpen={modalOpen} 
        title={currentOcrItem?.type === 'job' ? 'Review Job Description' : `Review Resume: ${currentOcrItem?.originalName}`}
        initialText={modalText}
        onSave={handleOcrSave}
        onCancel={handleOcrCancel}
      />
    </UploadCard>
  );
};

export default UploadSection;
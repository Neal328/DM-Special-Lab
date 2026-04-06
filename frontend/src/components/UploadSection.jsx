import React, { useState } from 'react';
import styled from 'styled-components';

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
  background: #f8fafc;
  border: 2px dashed #cbd5e1;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 1.5rem;
  transition: all 0.3s ease;
  cursor: pointer;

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
  const [resumeFiles, setResumeFiles] = useState(null);
  const [jobFileName, setJobFileName] = useState('');
  const [resumeFileNames, setResumeFileNames] = useState('');

  const handleJobFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setJobFile(file);
      setJobFileName(file.name);
    }
  };

  const handleResumeFilesChange = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      setResumeFiles(files);
      const names = Array.from(files).map(f => f.name).join(', ');
      setResumeFileNames(`${files.length} file(s): ${names}`);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (jobFile && resumeFiles) {
      onAnalyze(jobFile, resumeFiles);
    }
  };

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
        <UploadBox className={jobFile ? 'has-file' : ''}>
          <input
            type="file"
            id="jobDescription"
            accept=".txt,.pdf,.docx"
            onChange={handleJobFileChange}
            required
            hidden
          />
          <UploadLabel htmlFor="jobDescription">
            <UploadIcon>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <path d="M9 12H15M9 16H15M17 21H7C5.89543 21 5 20.1046 5 19V5C5 3.89543 5.89543 3 7 3H12.5858C12.851 3 13.1054 3.10536 13.2929 3.29289L18.7071 8.70711C18.8946 8.89464 19 9.149 19 9.41421V19C19 20.1046 18.1046 21 17 21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </UploadIcon>
            <UploadTitle>Upload Job Description</UploadTitle>
            <UploadSubtitle>PDF, DOC, or TXT up to 5MB</UploadSubtitle>
          </UploadLabel>
          <FilePreview show={!!jobFileName}>
            ✓ {jobFileName}
          </FilePreview>
        </UploadBox>

        <UploadBox className={resumeFiles ? 'has-file' : ''}>
          <input
            type="file"
            id="resumes"
            accept=".txt,.pdf,.docx"
            multiple
            onChange={handleResumeFilesChange}
            required
            hidden
          />
          <UploadLabel htmlFor="resumes">
            <UploadIcon>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <path d="M7 16V4M7 4L3 8M7 4L11 8M17 8V20M17 20L21 16M17 20L13 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </UploadIcon>
            <UploadTitle>Upload Resumes (Multiple Files)</UploadTitle>
            <UploadSubtitle>PDF or DOC up to 5MB each • Maximum 20 files</UploadSubtitle>
          </UploadLabel>
          <FilePreview show={!!resumeFileNames}>
            ✓ {resumeFileNames}
          </FilePreview>
        </UploadBox>

        <AnalyzeBtn type="submit" disabled={!jobFile || !resumeFiles}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M13 10V3L4 14H11L11 21L20 10L13 10Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Analyze Resumes
        </AnalyzeBtn>
      </form>
    </UploadCard>
  );
};

export default UploadSection;
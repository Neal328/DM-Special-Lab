import React, { useState } from 'react';
import styled from 'styled-components';
import axios from 'axios';
import Navbar from './components/Navbar';
import UploadSection from './components/UploadSection';
import LoadingSection from './components/LoadingSection';
import ResultsSection from './components/ResultsSection';

const AppContainer = styled.div`
  background: #f8fafc;
  min-height: 100vh;
`;

const MainContent = styled.main`
  padding: 4rem 2rem;
  min-height: calc(100vh - 80px);

  @media (max-width: 768px) {
    padding: 2rem 1rem;
  }
`;

const ContentWrapper = styled.div`
  max-width: 640px;
  margin: 0 auto;
`;

function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleAnalyze = async (jobFile, resumeFiles) => {
    setIsLoading(true);
    setError(null);
    setResults(null);

    const formData = new FormData();
    formData.append('job_description', jobFile);
    
    Array.from(resumeFiles).forEach(file => {
      formData.append('resumes', file);
    });

    try {
      const response = await axios.post('http://localhost:5000/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setResults(response.data);
      setIsLoading(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <AppContainer>
      <Navbar />
      <MainContent>
        <ContentWrapper>
          {!isLoading && !results && (
            <UploadSection onAnalyze={handleAnalyze} error={error} />
          )}
          
          {isLoading && <LoadingSection />}
          
          {results && !isLoading && <ResultsSection results={results} />}
        </ContentWrapper>
      </MainContent>
    </AppContainer>
  );
}

export default App;
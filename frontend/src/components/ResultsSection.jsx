import React from 'react';
import styled, { keyframes } from 'styled-components';
import SummaryCard from './SummaryCard';
import ResultCard from './ResultCard';

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const ResultsContainer = styled.div`
  animation: ${fadeIn} 0.5s ease;
`;

const ResultsHeader = styled.div`
  margin-bottom: 1.5rem;
`;

const ResultsTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
`;

const ResultsGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const ResultsSection = ({ results }) => {
  return (
    <ResultsContainer>
      <ResultsHeader>
        <ResultsTitle>Analysis Results</ResultsTitle>
      </ResultsHeader>

      <SummaryCard summary={results.summary} />

      <ResultsGrid>
        {results.results.map((result, index) => (
          <ResultCard key={index} result={result} index={index} />
        ))}
      </ResultsGrid>
    </ResultsContainer>
  );
};

export default ResultsSection;
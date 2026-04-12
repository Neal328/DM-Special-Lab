import React from 'react';
import styled, { keyframes } from 'styled-components';

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const LoadingContainer = styled.div`
  background: #ffffff;
  border-radius: 16px;
  padding: 3rem;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
  border: 1px solid #e2e8f0;
`;

const LoadingContent = styled.div`
  text-align: center;
`;

const Loader = styled.div`
  width: 48px;
  height: 48px;
  border: 4px solid #e2e8f0;
  border-top-color: #6366f1;
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
  margin: 0 auto 1.5rem;
`;

const LoadingTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.5rem;
`;

const LoadingSubtitle = styled.p`
  font-size: 0.9375rem;
  color: #64748b;
  margin-bottom: 2rem;
`;

const LoadingSteps = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  text-align: left;
  max-width: 400px;
  margin: 0 auto;
`;

const LoadingStep = styled.div`
  padding: 0.75rem 1rem;
  background: #f8fafc;
  border-radius: 8px;
  font-size: 0.875rem;
  color: #64748b;
`;

const LoadingSection = () => {
  return (
    <LoadingContainer>
      <LoadingContent>
        <Loader />
        <LoadingTitle>Analyzing Documents...</LoadingTitle>
        <LoadingSubtitle>Processing with enhanced TF-IDF algorithm</LoadingSubtitle>
        <LoadingSteps>
          <LoadingStep>✓ Parsing documents</LoadingStep>
          <LoadingStep>✓ Building TF-IDF vectors</LoadingStep>
          <LoadingStep>✓ Computing similarity scores</LoadingStep>
          <LoadingStep>✓ Analyzing skills match</LoadingStep>
          <LoadingStep>✓ Generating recommendations</LoadingStep>
        </LoadingSteps>
      </LoadingContent>
    </LoadingContainer>
  );
};

export default LoadingSection;
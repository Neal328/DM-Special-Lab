import React from 'react';
import styled from 'styled-components';

const SummaryContainer = styled.div`
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  padding: 2rem;
  border-radius: 16px;
  margin-bottom: 2rem;
  box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1);
`;

const SummaryTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
`;

const SummaryStats = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
`;

const StatItem = styled.div`
  background: rgba(255, 255, 255, 0.15);
  padding: 1rem;
  border-radius: 12px;
  text-align: center;
  backdrop-filter: blur(10px);
`;

const StatValue = styled.span`
  display: block;
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
`;

const StatLabel = styled.span`
  font-size: 0.875rem;
  opacity: 0.9;
`;

const TopCandidate = styled.p`
  margin-top: 1.5rem;
  font-size: 1.1rem;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
`;

const SummaryCard = ({ summary }) => {
  return (
    <SummaryContainer>
      <SummaryTitle>📊 Analysis Summary</SummaryTitle>
      <SummaryStats>
        <StatItem>
          <StatValue>{summary.total_resumes}</StatValue>
          <StatLabel>Total Resumes</StatLabel>
        </StatItem>
        <StatItem>
          <StatValue>{summary.recommended}</StatValue>
          <StatLabel>Recommended</StatLabel>
        </StatItem>
        <StatItem>
          <StatValue>{summary.consider}</StatValue>
          <StatLabel>Consider</StatLabel>
        </StatItem>
        <StatItem>
          <StatValue>{summary.average_score}%</StatValue>
          <StatLabel>Avg Score</StatLabel>
        </StatItem>
      </SummaryStats>
      {summary.top_candidate && (
        <TopCandidate>
          🏆 <strong>Top Candidate:</strong> {summary.top_candidate}
        </TopCandidate>
      )}
    </SummaryContainer>
  );
};

export default SummaryCard;
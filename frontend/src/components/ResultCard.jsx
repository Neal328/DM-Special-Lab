import React from 'react';
import styled from 'styled-components';

const Card = styled.div`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1);
    transform: translateY(-2px);
  }
`;

const ResultHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  flex-wrap: wrap;
  gap: 1rem;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;

const RankBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: ${props => {
    if (props.rank === 'gold') return 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)';
    if (props.rank === 'silver') return 'linear-gradient(135deg, #e5e7eb 0%, #9ca3af 100%)';
    if (props.rank === 'bronze') return 'linear-gradient(135deg, #d97706 0%, #92400e 100%)';
    return 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)';
  }};
  color: white;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
`;

const ResumeName = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0.5rem 0 0 0;
`;

const DecisionBadge = styled.span`
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  background: ${props => {
    if (props.decision === 'recommend') return '#d1fae5';
    if (props.decision === 'consider') return '#fef3c7';
    if (props.decision === 'review') return '#fed7aa';
    return '#fee2e2';
  }};
  color: ${props => {
    if (props.decision === 'recommend') return '#065f46';
    if (props.decision === 'consider') return '#92400e';
    if (props.decision === 'review') return '#9a3412';
    return '#991b1b';
  }};
`;

const ScoreGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const ScoreItem = styled.div`
  background: #f8fafc;
  padding: 1.25rem;
  border-radius: 12px;
  text-align: center;
`;

const ScoreLabel = styled.div`
  font-size: 0.875rem;
  color: #64748b;
  margin-bottom: 0.5rem;
  font-weight: 500;
`;

const ScoreValue = styled.div`
  font-size: 1.75rem;
  font-weight: 700;
  color: #6366f1;
  margin-bottom: 0.5rem;
`;

const ScoreBar = styled.div`
  height: 6px;
  background: #e2e8f0;
  border-radius: 3px;
  overflow: hidden;
`;

const ScoreFill = styled.div`
  height: 100%;
  width: ${props => props.width}%;
  background: linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%);
  border-radius: 3px;
  transition: width 0.6s ease;
`;

const SkillsSection = styled.div`
  margin-bottom: 1.5rem;
`;

const SkillsRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const SkillsBox = styled.div`
  background: #f8fafc;
  padding: 1.25rem;
  border-radius: 12px;
`;

const SkillsTitle = styled.h4`
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.75rem;
`;

const SkillTag = styled.span`
  display: inline-block;
  padding: 0.375rem 0.75rem;
  margin: 0.25rem 0.25rem 0.25rem 0;
  border-radius: 6px;
  font-size: 0.8125rem;
  font-weight: 500;
  background: ${props => props.matched ? '#d1fae5' : '#fee2e2'};
  color: ${props => props.matched ? '#065f46' : '#991b1b'};
`;

const RecommendationBox = styled.div`
  background: #fef3c7;
  border-left: 4px solid #f59e0b;
  padding: 1.25rem;
  border-radius: 8px;

  p {
    margin: 0;
    color: #78350f;
    line-height: 1.6;
    font-size: 0.9375rem;

    &:not(:last-child) {
      margin-bottom: 0.75rem;
    }

    strong {
      color: #92400e;
    }
  }
`;

const EmptyMessage = styled.p`
  color: #666;
  font-size: 0.875rem;
`;

const ResultCard = ({ result, index }) => {
  const getRankBadgeClass = () => {
    if (index === 0) return 'gold';
    if (index === 1) return 'silver';
    if (index === 2) return 'bronze';
    return '';
  };

  const getDecisionClass = (decision) => {
    if (decision === 'RECOMMEND FOR INTERVIEW') return 'recommend';
    if (decision === 'CONSIDER FOR INTERVIEW') return 'consider';
    if (decision === 'SECOND ROUND REVIEW') return 'review';
    return 'not-recommend';
  };

  return (
    <Card>
      <ResultHeader>
        <div>
          <RankBadge rank={getRankBadgeClass()}>
            Rank #{result.rank}
          </RankBadge>
          <ResumeName>{result.resume_name}</ResumeName>
        </div>
        <DecisionBadge decision={getDecisionClass(result.decision)}>
          {result.decision}
        </DecisionBadge>
      </ResultHeader>

      <ScoreGrid>
        <ScoreItem>
          <ScoreLabel>Overall Match</ScoreLabel>
          <ScoreValue>{result.overall_score}%</ScoreValue>
          <ScoreBar>
            <ScoreFill width={result.overall_score} />
          </ScoreBar>
        </ScoreItem>
        <ScoreItem>
          <ScoreLabel>Content Similarity</ScoreLabel>
          <ScoreValue>{result.content_similarity}%</ScoreValue>
          <ScoreBar>
            <ScoreFill width={result.content_similarity} />
          </ScoreBar>
        </ScoreItem>
        <ScoreItem>
          <ScoreLabel>Skills Match</ScoreLabel>
          <ScoreValue>{result.skills_score}%</ScoreValue>
          <ScoreBar>
            <ScoreFill width={result.skills_score} />
          </ScoreBar>
        </ScoreItem>
        <ScoreItem>
          <ScoreLabel>Experience</ScoreLabel>
          <ScoreValue>{result.experience_score}%</ScoreValue>
          <ScoreBar>
            <ScoreFill width={result.experience_score} />
          </ScoreBar>
        </ScoreItem>
      </ScoreGrid>

      <SkillsSection>
        <SkillsRow>
          <SkillsBox>
            <SkillsTitle>✅ Matched Skills ({result.matched_skills.length})</SkillsTitle>
            {result.matched_skills.length > 0 ? (
              result.matched_skills.map((skill, i) => (
                <SkillTag key={i} matched>{skill}</SkillTag>
              ))
            ) : (
              <EmptyMessage>No specific skills matched</EmptyMessage>
            )}
          </SkillsBox>
          <SkillsBox>
            <SkillsTitle>❌ Missing Skills ({result.missing_skills.length})</SkillsTitle>
            {result.missing_skills.length > 0 ? (
              result.missing_skills.map((skill, i) => (
                <SkillTag key={i}>{skill}</SkillTag>
              ))
            ) : (
              <EmptyMessage>All required skills present</EmptyMessage>
            )}
          </SkillsBox>
        </SkillsRow>
      </SkillsSection>

      <RecommendationBox>
        <p><strong>💡 Recommendation:</strong> {result.recommendation}</p>
        {result.experience_match && (
          <p><strong>Experience:</strong> {result.experience_match}</p>
        )}
        {result.education_match && (
          <p><strong>Education:</strong> {result.education_match}</p>
        )}
      </RecommendationBox>
    </Card>
  );
};

export default ResultCard;
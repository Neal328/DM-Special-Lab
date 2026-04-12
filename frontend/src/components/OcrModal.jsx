import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import Draggable from 'react-draggable';

const ModalContainer = styled.div`
  position: fixed;
  top: 20vh;
  left: 20vw; /* Using 20vw instead of 50% translation to avoid react-draggable conflicts with CSS transform */
  width: 600px;
  max-width: 90vw;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
`;

const ModalHeader = styled.div`
  padding: 1rem 1.5rem;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  border-radius: 12px 12px 0 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: grab;
  
  &:active {
    cursor: grabbing;
  }
`;

const Title = styled.h3`
  margin: 0;
  font-size: 1.125rem;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const DragIcon = styled.div`
  color: #94a3b8;
  display: flex;
`;

const ModalBody = styled.div`
  padding: 1.5rem;
  flex: 1;
`;

const TextArea = styled.textarea`
  width: 100%;
  height: 350px;
  padding: 0.75rem;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  font-family: inherit;
  font-size: 0.875rem;
  color: #334155;
  resize: vertical;
  background: #f8fafc;
  
  &:focus {
    outline: none;
    border-color: #6366f1;
    background: #ffffff;
  }
`;

const ModalFooter = styled.div`
  padding: 1rem 1.5rem;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
`;

const Button = styled.button`
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  ${props => props.variant === 'primary' ? `
    background: #6366f1;
    color: white;
    border: none;
    &:hover { background: #4f46e5; }
  ` : `
    background: white;
    color: #64748b;
    border: 1px solid #cbd5e1;
    &:hover { background: #f1f5f9; color: #334155; }
  `}
`;

const OcrModal = ({ isOpen, title, initialText, onSave, onCancel }) => {
  const [text, setText] = useState('');

  useEffect(() => {
    if (isOpen) {
      setText(initialText);
    }
  }, [isOpen, initialText]);

  if (!isOpen) return null;

  return (
    <Draggable handle=".handle" defaultPosition={{x: 0, y: 0}}>
      <ModalContainer>
        <ModalHeader className="handle">
          <Title>
            <DragIcon>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M8 9H8.01M16 9H16.01M8 15H8.01M16 15H16.01M8 12H8.01M16 12H16.01" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </DragIcon>
            {title || 'Review Scanned Text'}
          </Title>
        </ModalHeader>
        <ModalBody>
          <p style={{ margin: '0 0 10px 0', fontSize: '0.875rem', color: '#64748b' }}>
            Please review and correct any errors from the image scan before proceeding.
          </p>
          <TextArea 
            value={text} 
            onChange={(e) => setText(e.target.value)} 
          />
        </ModalBody>
        <ModalFooter>
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button variant="primary" onClick={() => onSave(text)}>Save Document</Button>
        </ModalFooter>
      </ModalContainer>
    </Draggable>
  );
};

export default OcrModal;

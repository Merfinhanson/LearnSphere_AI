// Plagiarism Detection Page - Main container for plagiarism features
import React, { useState } from 'react';
import PlagiarismDashboard from '../../components/plagiarism/PlagiarismDashboard';
import ComparisonView from '../../components/plagiarism/ComparisonView';

const PlagiarismPage = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [comparisonData, setComparisonData] = useState(null);

  const showComparison = (student1Id, student2Id, examId) => {
    setComparisonData({ student1Id, student2Id, examId });
    setCurrentView('comparison');
  };

  const backToDashboard = () => {
    setCurrentView('dashboard');
    setComparisonData(null);
  };

  if (currentView === 'comparison' && comparisonData) {
    return (
      <ComparisonView
        student1Id={comparisonData.student1Id}
        student2Id={comparisonData.student2Id}
        examId={comparisonData.examId}
        onBack={backToDashboard}
      />
    );
  }

  return (
    <PlagiarismDashboard 
      onShowComparison={showComparison}
    />
  );
};

export default PlagiarismPage;
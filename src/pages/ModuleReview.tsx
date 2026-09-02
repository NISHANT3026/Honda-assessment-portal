import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, CheckCircle2, XCircle, AlertCircle, HelpCircle } from 'lucide-react';
import { useAssessment } from '../context/AssessmentContext';
import { DataService } from '../lib/data/DataService';
import { Module, AppSettings } from '../lib/data/types';
import { GradingResult, GradingService } from '../lib/grading/GradingService';

export function ModuleReview() {
  const { id: moduleId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { activeSession } = useAssessment();
  
  const [module, setModule] = useState<Module | null>(null);
  const [gradingResult, setGradingResult] = useState<GradingResult | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);

  useEffect(() => {
    if (!activeSession) {
      navigate('/dashboard');
      return;
    }

    if (moduleId) {
      const loadedSettings = DataService.getSettings();
      setSettings(loadedSettings);

      const loadedModule = DataService.getModule(moduleId);
      const loadedQuestions = DataService.getQuestions(moduleId);
      const attempt = activeSession.moduleAttempts[moduleId];

      if (!loadedModule || !attempt || attempt.status !== 'completed') {
        navigate('/dashboard');
        return;
      }

      setModule(loadedModule);
      const result = GradingService.gradeModule(loadedQuestions, attempt.answers);
      setGradingResult(result);
    }
  }, [moduleId, activeSession, navigate]);

  if (!module || !gradingResult || !activeSession || !settings) {
    return (
      <div className="flex items-center justify-center h-64 flex-grow">
        <div className="w-12 h-12 border-4 border-gray-300 border-t-[#E31837] rounded-full animate-spin"></div>
      </div>
    );
  }

  const isPassed = gradingResult.percentage >= settings.passMark;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow flex flex-col">
      <div className="mb-6">
        <button 
          onClick={() => navigate('/dashboard')}
          className="flex items-center text-sm font-bold text-gray-500 hover:text-gray-900 uppercase tracking-widest transition-colors mb-4"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Back to Dashboard
        </button>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">{module.name} - Review</h1>
          <p className="text-gray-500 mt-1 text-sm uppercase tracking-widest font-bold">
            Candidate: {activeSession.candidateName}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-sm border border-gray-200 shadow-sm flex flex-col items-center justify-center text-center">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Score</p>
          <p className="text-3xl font-extrabold text-gray-900">{gradingResult.score} / {gradingResult.totalQuestions}</p>
        </div>
        <div className="bg-white p-6 rounded-sm border border-gray-200 shadow-sm flex flex-col items-center justify-center text-center">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Percentage</p>
          <p className="text-3xl font-extrabold text-gray-900">{gradingResult.percentage.toFixed(0)}%</p>
        </div>
        <div className="bg-white p-6 rounded-sm border border-gray-200 shadow-sm flex flex-col items-center justify-center text-center md:col-span-2">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Status (Pass Mark: {settings.passMark}%)</p>
          <div className={`mt-2 px-6 py-2 rounded-full font-bold uppercase tracking-widest text-sm ${
            isPassed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {isPassed ? 'Passed' : 'Failed'}
          </div>
        </div>
      </div>

      <div className="flex space-x-4 mb-6">
        <div className="flex items-center text-sm text-gray-600 font-medium">
          <CheckCircle2 className="w-4 h-4 text-green-500 mr-2" />
          {gradingResult.correctCount} Correct
        </div>
        <div className="flex items-center text-sm text-gray-600 font-medium">
          <XCircle className="w-4 h-4 text-red-500 mr-2" />
          {gradingResult.incorrectCount} Incorrect
        </div>
        <div className="flex items-center text-sm text-gray-600 font-medium">
          <AlertCircle className="w-4 h-4 text-yellow-500 mr-2" />
          {gradingResult.unansweredCount} Unanswered
        </div>
      </div>

      <div className="space-y-6">
        {Object.values(gradingResult.questionResults).map((qr: any, idx) => (
          <div key={qr.questionId} className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden">
            <div className={`p-4 border-b flex items-start gap-4 ${
              qr.isCorrect ? 'bg-green-50/50 border-green-100' : 
              qr.selectedAnswer ? 'bg-red-50/50 border-red-100' : 'bg-yellow-50/50 border-yellow-100'
            }`}>
              <div className="mt-1 shrink-0">
                {qr.isCorrect ? (
                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                ) : qr.selectedAnswer ? (
                  <XCircle className="w-6 h-6 text-red-500" />
                ) : (
                  <AlertCircle className="w-6 h-6 text-yellow-500" />
                )}
              </div>
              <div>
                <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-1">Question {idx + 1}</p>
                <p className="text-gray-900 font-medium leading-relaxed">{qr.questionText}</p>
              </div>
            </div>
            
            <div className="p-6 bg-white space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Candidate's Answer</p>
                  <div className={`p-3 rounded-sm border ${
                    qr.isCorrect ? 'bg-green-50 border-green-200 text-green-900' : 
                    qr.selectedAnswer ? 'bg-red-50 border-red-200 text-red-900' : 'bg-gray-50 border-gray-200 text-gray-500 italic'
                  }`}>
                    {qr.selectedAnswer || 'Not answered'}
                  </div>
                </div>
                
                {!qr.isCorrect && (
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Correct Answer</p>
                    <div className="p-3 rounded-sm border bg-gray-50 border-gray-200 text-gray-900">
                      {qr.correctAnswer}
                    </div>
                  </div>
                )}
              </div>

              {settings.showExplanations && qr.explanation && (
                <div className="mt-4 bg-blue-50 border border-blue-100 p-4 rounded-sm flex items-start">
                  <HelpCircle className="w-5 h-5 text-blue-500 mr-3 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-blue-800 uppercase tracking-widest mb-1">Explanation</p>
                    <p className="text-sm text-blue-900 leading-relaxed">{qr.explanation}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

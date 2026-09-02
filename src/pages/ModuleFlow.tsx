import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ArrowRight, ArrowLeft, AlertTriangle, List, CheckCircle2 } from 'lucide-react';
import { useAssessment } from '../context/AssessmentContext';
import { DataService } from '../lib/data/DataService';
import { Module, Question, AppSettings } from '../lib/data/types';
import { GradingService } from '../lib/grading/GradingService';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';

export function ModuleFlow() {
  const { id: moduleId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { activeSession, updateModuleAnswer, submitModuleAttempt, refreshSessions } = useAssessment();
  
  const [module, setModule] = useState<Module | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = ''; // Standard way to trigger the browser's confirmation dialog
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  useEffect(() => {
    if (!activeSession) {
      navigate('/dashboard');
      return;
    }

    if (moduleId) {
      const loadedSettings = DataService.getSettings();
      setSettings(loadedSettings);
      
      const loadedModule = DataService.getModule(moduleId);
      const loadedQuestions = DataService.getQuestions(moduleId).filter(q => q.enabled);
      
      if (!loadedModule || loadedQuestions.length === 0) {
        navigate('/dashboard');
        return;
      }
      
      setModule(loadedModule);
      setQuestions(loadedQuestions);

      // Initialize attempt if it doesn't exist
      const attempt = activeSession.moduleAttempts[moduleId];
      if (!attempt) {
        DataService.updateSession(activeSession.id, {
          moduleAttempts: {
            ...activeSession.moduleAttempts,
            [moduleId]: {
              moduleId,
              answers: {},
              score: 0,
              totalQuestions: loadedQuestions.length,
              percentage: 0,
              startedAt: new Date().toISOString(),
              completedAt: null,
              status: 'in_progress'
            }
          }
        });
        refreshSessions();
      } else if (attempt.status === 'completed') {
        // If already completed, go back or to review
        navigate(`/dashboard`);
      }
      
      setIsLoading(false);
    }
  }, [moduleId, activeSession, navigate, refreshSessions]);

  if (isLoading || !module || questions.length === 0 || !activeSession || !settings) {
    return (
      <div className="flex items-center justify-center h-64 flex-grow">
        <div className="w-12 h-12 border-4 border-gray-300 border-t-[#E31837] rounded-full animate-spin"></div>
      </div>
    );
  }

  const currentAttempt = activeSession.moduleAttempts[moduleId!];
  const answers = currentAttempt?.answers || {};
  const answeredCount = Object.keys(answers).length;
  const progressPercentage = (answeredCount / questions.length) * 100;
  
  const handleAnswerSelect = (questionId: string, answer: string) => {
    updateModuleAnswer(moduleId!, questionId, answer);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsReviewMode(true);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleSubmit = () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    
    // Prevent duplicate submission if already completed
    if (activeSession?.moduleAttempts[moduleId!]?.status === 'completed') {
      setShowConfirmModal(false);
      navigate(`/dashboard`);
      return;
    }

    const result = GradingService.gradeModule(questions, answers);
    submitModuleAttempt(moduleId!, result);
    setShowConfirmModal(false);
    navigate(`/dashboard`);
  };

  const unansweredCount = questions.length - answeredCount;
  const isAllMode = settings.questionDisplayMode === 'all';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow flex flex-col">
      <div className="mb-6">
        <button 
          onClick={() => navigate('/dashboard')}
          className="flex items-center text-sm font-bold text-gray-500 hover:text-gray-900 uppercase tracking-widest transition-colors mb-4"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Back to Dashboard
        </button>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">{module.name}</h1>
            <p className="text-gray-500 mt-1 text-sm uppercase tracking-widest font-bold">
              {isAllMode ? `Total Questions: ${questions.length}` : `Question ${currentIndex + 1} of ${questions.length}`}
            </p>
          </div>
          {!isAllMode && (
            isReviewMode ? (
              <Button variant="outline" onClick={() => setIsReviewMode(false)}>
                Back to Questions
              </Button>
            ) : (
              <Button variant="outline" onClick={() => setIsReviewMode(true)}>
                <List className="w-4 h-4 mr-2" />
                Review Screen
              </Button>
            )
          )}
        </div>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-1.5 mb-8 overflow-hidden">
        <div 
          className="bg-[#E31837] h-1.5 transition-all duration-300 ease-out" 
          style={{ width: `${progressPercentage}%` }}
        ></div>
      </div>

      <div className="flex-grow flex flex-col">
        {isAllMode ? (
          <div className="space-y-6 mb-8">
            {questions.map((q, idx) => (
              <div key={q.id} className="bg-white border border-gray-200 rounded-sm shadow-sm p-8">
                <div className="mb-6">
                  <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs font-bold uppercase tracking-widest rounded-sm mb-4">
                    Question {idx + 1}
                  </span>
                  <h2 className="text-lg font-bold text-gray-900 leading-relaxed">
                    {q.questionText}
                  </h2>
                </div>
                <div className="space-y-3">
                  {q.options.map((option, optIdx) => {
                    const isSelected = answers[q.id] === option;
                    return (
                      <label 
                        key={optIdx} 
                        className={`block border p-4 rounded-sm cursor-pointer transition-colors ${
                          isSelected 
                            ? 'border-[#E31837] bg-red-50' 
                            : 'border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center">
                          <input
                            type="radio"
                            name={`question-${q.id}`}
                            checked={isSelected}
                            onChange={() => handleAnswerSelect(q.id, option)}
                            className="w-4 h-4 text-[#E31837] focus:ring-[#E31837] border-gray-300 mr-4 shrink-0 hidden"
                          />
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center mr-4 shrink-0 transition-colors ${
                            isSelected ? 'border-[#E31837]' : 'border-gray-300'
                          }`}>
                            {isSelected && <div className="w-2.5 h-2.5 bg-[#E31837] rounded-full"></div>}
                          </div>
                          <span className={`text-sm md:text-base ${isSelected ? 'text-gray-900 font-semibold' : 'text-gray-700'}`}>
                            {option}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="flex justify-end pt-4">
              <Button variant="primary" onClick={() => setShowConfirmModal(true)}>
                Submit Assessment
              </Button>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-sm shadow-sm flex-grow flex flex-col">
            {!isReviewMode ? (
              <div className="p-8 flex-grow flex flex-col">
                <div className="mb-8">
                  <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs font-bold uppercase tracking-widest rounded-sm mb-4">
                    Question {currentIndex + 1}
                  </span>
                  <h2 className="text-xl font-bold text-gray-900 leading-relaxed">
                    {questions[currentIndex].questionText}
                  </h2>
                </div>

                <div className="space-y-3 flex-grow">
                  {questions[currentIndex].options.map((option, idx) => {
                    const isSelected = answers[questions[currentIndex].id] === option;
                    return (
                      <label 
                        key={idx} 
                        className={`block border p-4 rounded-sm cursor-pointer transition-colors ${
                          isSelected 
                            ? 'border-[#E31837] bg-red-50' 
                            : 'border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center">
                          <input
                            type="radio"
                            name="single-question-opt"
                            checked={isSelected}
                            onChange={() => handleAnswerSelect(questions[currentIndex].id, option)}
                            className="hidden"
                          />
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center mr-4 shrink-0 transition-colors ${
                            isSelected ? 'border-[#E31837]' : 'border-gray-300'
                          }`}>
                            {isSelected && <div className="w-2.5 h-2.5 bg-[#E31837] rounded-full"></div>}
                          </div>
                          <span className={`text-sm md:text-base ${isSelected ? 'text-gray-900 font-semibold' : 'text-gray-700'}`}>
                            {option}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>

                <div className="flex justify-between items-center mt-10 pt-6 border-t border-gray-100">
                  <Button 
                    variant="outline" 
                    onClick={handlePrev} 
                    disabled={currentIndex === 0}
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Previous
                  </Button>
                  <Button 
                    variant="primary" 
                    onClick={handleNext}
                  >
                    {currentIndex === questions.length - 1 ? 'Review Answers' : 'Next Question'}
                    {currentIndex !== questions.length - 1 && <ArrowRight className="w-4 h-4 ml-2" />}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-8 flex-grow flex flex-col">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Review Assessment</h2>
                
                {unansweredCount > 0 && (
                  <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-sm flex items-start mb-6">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 mr-3 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-yellow-800 font-bold mb-1">Incomplete Assessment</p>
                      <p className="text-sm text-yellow-700">
                        You have {unansweredCount} unanswered {unansweredCount === 1 ? 'question' : 'questions'}. 
                        Are you sure you want to submit?
                      </p>
                    </div>
                  </div>
                )}

                <div className="bg-gray-50 border border-gray-200 rounded-sm mb-8 overflow-hidden flex-grow max-h-[60vh] overflow-y-auto">
                  <div className="divide-y divide-gray-200">
                    {questions.map((q, idx) => {
                      const isAnswered = !!answers[q.id];
                      return (
                        <div key={q.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white hover:bg-gray-50 transition-colors">
                          <div className="flex items-start">
                            <div className="mr-4 mt-1">
                              {isAnswered ? (
                                <CheckCircle2 className="w-5 h-5 text-green-500" />
                              ) : (
                                <div className="w-5 h-5 rounded-full border-2 border-dashed border-gray-300" />
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-gray-900 mb-1">Question {idx + 1}</p>
                              <p className="text-sm text-gray-600 line-clamp-1">{q.questionText}</p>
                              <p className={`text-xs mt-1 ${isAnswered ? 'text-gray-500 font-medium' : 'text-[#E31837] font-bold'}`}>
                                {isAnswered ? `Selected: ${answers[q.id]}` : 'Unanswered'}
                              </p>
                            </div>
                          </div>
                          <Button 
                            variant="secondary" 
                            size="sm" 
                            className="shrink-0 self-start md:self-auto"
                            onClick={() => {
                              setCurrentIndex(idx);
                              setIsReviewMode(false);
                            }}
                          >
                            {isAnswered ? 'Change Answer' : 'Answer Question'}
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-100">
                  <Button variant="outline" onClick={() => setIsReviewMode(false)}>
                    Return to Questions
                  </Button>
                  <Button variant="primary" onClick={() => setShowConfirmModal(true)}>
                    Submit Assessment
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <Modal 
        isOpen={showConfirmModal} 
        onClose={() => setShowConfirmModal(false)}
        title="Submit Assessment"
      >
        <div className="space-y-6">
          <p className="text-sm text-gray-600">
            You are about to submit the <strong>{module.name}</strong> assessment. 
            Once submitted, you will not be able to change your answers.
          </p>

          <div className="bg-gray-50 p-4 rounded-sm border border-gray-200">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-500 font-bold uppercase tracking-widest">Answered</span>
              <span className="font-bold text-gray-900">{answeredCount} of {questions.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500 font-bold uppercase tracking-widest">Unanswered</span>
              <span className={`font-bold ${unansweredCount > 0 ? 'text-[#E31837]' : 'text-green-600'}`}>
                {unansweredCount}
              </span>
            </div>
          </div>

          {unansweredCount > 0 && (
            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 text-sm text-yellow-800 font-medium">
              You still have unanswered questions. Are you sure you want to finish now?
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-2">
            <Button variant="ghost" onClick={() => setShowConfirmModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              Confirm Submission
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

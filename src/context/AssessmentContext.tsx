import React, { createContext, useContext, useState, useEffect } from 'react';
import { TestSession } from '../lib/data/types';
import { DataService } from '../lib/data/DataService';
import { GradingResult } from '../lib/grading/GradingService';
import { OneDriveUploadService } from '../lib/onedrive/OneDriveUploadService';

interface AssessmentContextType {
  activeSession: TestSession | null;
  pendingSessions: TestSession[];
  startSession: (data: Omit<TestSession, 'id' | 'startedAt' | 'completedAt' | 'moduleAttempts' | 'overallScore' | 'overallPercentage' | 'passFailStatus'>) => void;
  resumeSession: (id: string) => void;
  clearSession: () => void;
  completeSession: () => void;
  refreshSessions: () => void;
  updateModuleAnswer: (moduleId: string, questionId: string, answer: string) => void;
  submitModuleAttempt: (moduleId: string, result: GradingResult) => void;
}

const AssessmentContext = createContext<AssessmentContextType | undefined>(undefined);

export function AssessmentProvider({ children }: { children: React.ReactNode }) {
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [sessions, setSessions] = useState<TestSession[]>([]);

  const refreshSessions = () => {
    setSessions(DataService.getSessions());
  };

  useEffect(() => {
    refreshSessions();
    // Load persisted active session from sessionStorage if it exists
    const stored = sessionStorage.getItem('active_session_id');
    if (stored) {
      setActiveSessionId(stored);
    }
  }, []);

  const activeSession = sessions.find(s => s.id === activeSessionId) || null;
  const pendingSessions = sessions.filter(s => s.passFailStatus === 'pending');

  const startSession = (data: Omit<TestSession, 'id' | 'startedAt' | 'completedAt' | 'moduleAttempts' | 'overallScore' | 'overallPercentage' | 'passFailStatus'>) => {
    const newSession = DataService.createSession({
      ...data,
      startedAt: new Date().toISOString(),
      completedAt: null,
      moduleAttempts: {},
      overallScore: 0,
      overallPercentage: 0,
      passFailStatus: 'pending',
    });
    refreshSessions();
    setActiveSessionId(newSession.id);
    sessionStorage.setItem('active_session_id', newSession.id);
  };

  const resumeSession = (id: string) => {
    setActiveSessionId(id);
    sessionStorage.setItem('active_session_id', id);
  };

  const clearSession = () => {
    setActiveSessionId(null);
    sessionStorage.removeItem('active_session_id');
  };

  const completeSession = () => {
    if (!activeSession) return;
    
    const settings = DataService.getSettings();
    const isPassed = activeSession.overallPercentage >= settings.passMark;
    const sessionId = activeSession.id;
    
    DataService.updateSession(sessionId, {
      completedAt: new Date().toISOString(),
      passFailStatus: isPassed ? 'pass' : 'fail'
    });
    
    // Kick off OneDrive upload process asynchronously. Does not block.
    OneDriveUploadService.uploadAssessmentArtifacts(sessionId).then(() => {
      refreshSessions(); // refresh history table with new status
    });
    
    refreshSessions();
    clearSession();
  };

  const updateModuleAnswer = (moduleId: string, questionId: string, answer: string) => {
    if (!activeSession) return;
    
    const attempt = activeSession.moduleAttempts[moduleId] || {
      moduleId,
      answers: {},
      score: 0,
      totalQuestions: 0,
      percentage: 0,
      startedAt: new Date().toISOString(),
      completedAt: null,
      status: 'in_progress',
    };

    const updatedAttempt = {
      ...attempt,
      answers: { ...attempt.answers, [questionId]: answer },
      status: 'in_progress' as const,
    };

    DataService.updateSession(activeSession.id, {
      moduleAttempts: {
        ...activeSession.moduleAttempts,
        [moduleId]: updatedAttempt
      }
    });
    refreshSessions();
  };

  const submitModuleAttempt = (moduleId: string, result: GradingResult) => {
    if (!activeSession) return;
    
    const attempt = activeSession.moduleAttempts[moduleId];
    if (!attempt) return;

    const updatedAttempt = {
      ...attempt,
      score: result.score,
      totalQuestions: result.totalQuestions,
      percentage: result.percentage,
      completedAt: new Date().toISOString(),
      status: 'completed' as const,
    };

    const newAttempts = {
      ...activeSession.moduleAttempts,
      [moduleId]: updatedAttempt
    };

    let totalSessionScore = 0;
    let totalSessionPossible = 0;
    
    Object.values(newAttempts).forEach((att: any) => {
      if (att.status === 'completed') {
        totalSessionScore += att.score;
        totalSessionPossible += att.totalQuestions;
      }
    });

    const overallPercentage = totalSessionPossible > 0 ? (totalSessionScore / totalSessionPossible) * 100 : 0;

    DataService.updateSession(activeSession.id, {
      moduleAttempts: newAttempts,
      overallScore: totalSessionScore,
      overallPercentage
    });
    refreshSessions();
  };

  return (
    <AssessmentContext.Provider value={{
      activeSession,
      pendingSessions,
      startSession,
      resumeSession,
      clearSession,
      completeSession,
      refreshSessions,
      updateModuleAnswer,
      submitModuleAttempt
    }}>
      {children}
    </AssessmentContext.Provider>
  );
}

export function useAssessment() {
  const context = useContext(AssessmentContext);
  if (context === undefined) {
    throw new Error('useAssessment must be used within an AssessmentProvider');
  }
  return context;
}

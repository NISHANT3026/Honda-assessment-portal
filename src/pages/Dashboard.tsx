import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, FileText, Clock, AlertCircle, ArrowRight, Play, CheckCircle2 } from 'lucide-react';
import { DataService } from '../lib/data/DataService';
import { TestSession, Module, AppSettings } from '../lib/data/types';
import { Button } from '../components/ui/Button';
import { StartTestModal } from '../components/test/StartTestModal';
import { useAssessment } from '../context/AssessmentContext';

export function Dashboard() {
  const navigate = useNavigate();
  const { activeSession, pendingSessions, startSession, resumeSession, clearSession, completeSession } = useAssessment();
  const [modules, setModules] = useState<Module[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [isStartModalOpen, setIsStartModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const allModules = DataService.getModules().filter(m => m.enabled);
    setModules(allModules);
    setSettings(DataService.getSettings());
    setIsLoading(false);
  };

  const handleStartSession = (data: Partial<TestSession>) => {
    if (data.candidateName && data.candidateReference) {
      startSession({
        candidateName: data.candidateName,
        candidateReference: data.candidateReference,
        email: data.email,
        department: data.department
      });
    }
    setIsStartModalOpen(false);
  };

  if (isLoading || !settings) {
    return (
      <div className="flex items-center justify-center h-64 flex-grow">
        <div className="w-12 h-12 border-4 border-gray-300 border-t-[#E31837] rounded-full animate-spin"></div>
      </div>
    );
  }

  // Calculate overall progress based on modules if we have an active session
  let completedModulesCount = 0;
  let totalScore = 0;
  let totalPossibleScore = 0;

  if (activeSession) {
    modules.forEach(m => {
      const attempt = activeSession.moduleAttempts[m.id];
      if (attempt?.status === 'completed') {
        completedModulesCount++;
        totalScore += attempt.score;
      }
      if (attempt?.status === 'completed') {
        totalPossibleScore += m.questionCount;
      }
    });
  }

  const progressPercentage = activeSession ? (completedModulesCount / modules.length) * 100 : 0;
  const currentOverallScore = totalPossibleScore > 0 ? Math.round((totalScore / totalPossibleScore) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow flex flex-col">
      <div className="mb-8 border-b border-gray-200 pb-6 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{settings.assessmentTitle}</h1>
          <p className="text-gray-500 mt-2 text-sm uppercase tracking-widest font-bold">Admin Portal / Session Management</p>
        </div>
        <div className="flex space-x-3">
          {activeSession && (
            <>
              <Button onClick={clearSession} variant="outline">
                Close Session
              </Button>
              {completedModulesCount === modules.length && (
                <Button onClick={() => {
                  completeSession();
                  navigate('/history');
                }} className="bg-green-600 hover:bg-green-700 text-white">
                  Submit Assessment
                </Button>
              )}
            </>
          )}
          <Button onClick={() => setIsStartModalOpen(true)} variant="primary">
            Start New Test
          </Button>
        </div>
      </div>

      {!activeSession ? (
        <div className="space-y-8">
          <div className="bg-white p-12 text-center rounded-sm border border-gray-200 shadow-sm flex flex-col items-center">
            <AlertCircle className="w-12 h-12 text-gray-400 mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">No Active Candidate Session</h2>
            <p className="text-gray-500 max-w-md mx-auto mb-6">
              Please start a new test session to begin evaluating a candidate, or resume an existing active session below.
            </p>
            <Button onClick={() => setIsStartModalOpen(true)} variant="primary" size="lg">
              Start New Test
            </Button>
          </div>

          {pendingSessions.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-4">Pending Sessions to Resume</h3>
              <div className="bg-white rounded-sm border border-gray-200 shadow-sm overflow-hidden">
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 border-b border-gray-200 uppercase tracking-wider text-xs font-bold text-gray-500">
                    <tr>
                      <th className="px-6 py-4">Candidate Name</th>
                      <th className="px-6 py-4">Reference</th>
                      <th className="px-6 py-4">Started At</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pendingSessions.map(session => (
                      <tr key={session.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-semibold text-gray-900">{session.candidateName}</td>
                        <td className="px-6 py-4 font-mono text-xs">{session.candidateReference}</td>
                        <td className="px-6 py-4">{session.startedAt ? new Date(session.startedAt).toLocaleString() : 'N/A'}</td>
                        <td className="px-6 py-4 text-right">
                          <Button variant="secondary" size="sm" onClick={() => resumeSession(session.id)}>
                            Resume <ArrowRight className="w-4 h-4 ml-1" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Candidate Information Area */}
          <div className="bg-white p-6 rounded-sm border border-gray-200 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
                <User className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold tracking-widest text-gray-500 mb-1">Active Candidate</p>
                <h2 className="text-xl font-bold text-gray-900 leading-none">{activeSession.candidateName}</h2>
                <div className="flex space-x-3 mt-2">
                  <p className="text-xs text-gray-500 font-mono">{activeSession.candidateReference}</p>
                  {activeSession.department && <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">| {activeSession.department}</p>}
                </div>
              </div>
            </div>
            
            {/* Overall Progress Section */}
            <div className="flex-grow max-w-md w-full">
              <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                <span>Progress: {completedModulesCount} of {modules.length} Modules</span>
                {completedModulesCount > 0 && <span className="text-[#E31837]">Score: {currentOverallScore}%</span>}
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-[#E31837] h-2 transition-all duration-500 ease-out" 
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
            </div>
          </div>

          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-4">Assessment Modules</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map(module => {
              const attempt = activeSession.moduleAttempts[module.id];
              const status = attempt?.status || 'not_started';
              
              const statusStyles = {
                not_started: 'bg-gray-100 text-gray-700 border-gray-200',
                in_progress: 'bg-yellow-50 text-yellow-700 border-yellow-200',
                completed: 'bg-green-50 text-green-700 border-green-200',
              };

              const statusLabels = {
                not_started: 'Not Started',
                in_progress: 'In Progress',
                completed: 'Completed',
              };

              return (
                <div key={module.id} className="bg-white border border-gray-200 shadow-sm rounded-sm p-6 flex flex-col hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-4 gap-2">
                    <h4 className="font-bold text-lg text-gray-900 leading-tight">{module.name}</h4>
                    <span className={`px-2 py-1 text-[10px] uppercase font-bold tracking-widest rounded-sm border shrink-0 ${statusStyles[status]}`}>
                      {statusLabels[status]}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-500 mb-6 flex-grow">{module.description}</p>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="flex items-center text-xs uppercase tracking-widest font-bold text-gray-500">
                      <FileText className="w-4 h-4 mr-1.5" />
                      <span>{module.questionCount} Qs</span>
                    </div>
                    <div className="flex items-center text-xs uppercase tracking-widest font-bold text-gray-500">
                      <Clock className="w-4 h-4 mr-1.5" />
                      <span>{module.timeLimit}m</span>
                    </div>
                    
                    {status === 'completed' && attempt && (
                      <div className="col-span-2 flex items-center text-xs uppercase tracking-widest font-bold text-green-700 bg-green-50 px-3 py-2 rounded-sm border border-green-100">
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Score: {attempt.score} / {module.questionCount} ({Math.round((attempt.score / module.questionCount) * 100)}%)
                      </div>
                    )}
                  </div>
                  
                  {status === 'completed' ? (
                    <Button variant="outline" className="w-full" onClick={() => navigate(`/modules/${module.id}/review`)}>
                      Review Result
                    </Button>
                  ) : status === 'in_progress' ? (
                    <Button variant="primary" className="w-full" onClick={() => navigate(`/modules/${module.id}`)}>
                      Continue Module
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  ) : (
                    <Button variant="secondary" className="w-full" onClick={() => navigate(`/modules/${module.id}`)}>
                      Start Module
                      <Play className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      <StartTestModal 
        isOpen={isStartModalOpen} 
        onClose={() => setIsStartModalOpen(false)}
        onStart={handleStartSession}
      />
    </div>
  );
}

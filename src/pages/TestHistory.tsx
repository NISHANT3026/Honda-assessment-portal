import React, { useState, useEffect } from 'react';
import { DataService } from '../lib/data/DataService';
import { TestSession, AppSettings } from '../lib/data/types';
import { Button } from '../components/ui/Button';
import { FileJson, FileText, Search, Clock, CheckCircle2, XCircle, Trash2, Eye, AlertTriangle, Cloud, CloudOff, CloudCog } from 'lucide-react';
import { ReportService } from '../lib/reports/ReportService';
import { classNames } from '../lib/utils';
import { OneDriveUploadService } from '../lib/onedrive/OneDriveUploadService';

export function TestHistory() {
  const [sessions, setSessions] = useState<TestSession[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pass' | 'fail'>('all');
  const [minScore, setMinScore] = useState<number | ''>('');
  const [maxScore, setMaxScore] = useState<number | ''>('');
  
  // Modals
  const [sessionToDelete, setSessionToDelete] = useState<TestSession | null>(null);
  const [sessionToView, setSessionToView] = useState<TestSession | null>(null);

  useEffect(() => {
    loadData();
    
    // Set up a polling interval to catch upload status updates
    const interval = setInterval(() => {
      loadData();
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const loadData = () => {
    const allSessions = DataService.getSessions().filter(s => s.passFailStatus !== 'pending');
    allSessions.sort((a, b) => {
      const timeA = a.completedAt ? new Date(a.completedAt).getTime() : 0;
      const timeB = b.completedAt ? new Date(b.completedAt).getTime() : 0;
      return timeB - timeA;
    });
    
    setSessions(allSessions);
    setSettings(DataService.getSettings());
  };

  const handleDownloadPdf = (session: TestSession) => {
    ReportService.downloadPdf(session);
  };

  const handleDownloadJson = (session: TestSession) => {
    ReportService.downloadJson(session);
  };
  
  const handleRetryUpload = (session: TestSession) => {
    OneDriveUploadService.uploadAssessmentArtifacts(session.id).then(() => {
      loadData();
    });
    loadData(); // optimistic update to pending
  };

  const handleDelete = () => {
    if (sessionToDelete) {
      DataService.deleteSession(sessionToDelete.id);
      setSessionToDelete(null);
      loadData();
    }
  };

  const filteredSessions = sessions.filter(s => {
    const percentage = s.overallPercentage || 0;
    
    // Search query
    if (searchQuery && !s.candidateName.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !s.candidateReference.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    // Status filter
    if (statusFilter !== 'all' && s.passFailStatus !== statusFilter) {
      return false;
    }
    
    // Min score
    if (minScore !== '' && percentage < minScore) return false;
    
    // Max score
    if (maxScore !== '' && percentage > maxScore) return false;
    
    // Date range
    if (s.completedAt) {
      const completedDate = new Date(s.completedAt).setHours(0, 0, 0, 0);
      if (dateFrom && completedDate < new Date(dateFrom).setHours(0, 0, 0, 0)) return false;
      if (dateTo && completedDate > new Date(dateTo).setHours(0, 0, 0, 0)) return false;
    }
    
    return true;
  });

  const getOneDriveStatusIcon = (status?: 'pending' | 'success' | 'failed') => {
    switch(status) {
      case 'success': return <Cloud className="w-4 h-4 text-green-600" title="Uploaded to OneDrive" />;
      case 'failed': return <CloudOff className="w-4 h-4 text-red-600" title="Upload Failed" />;
      case 'pending': return <CloudCog className="w-4 h-4 text-amber-500 animate-pulse" title="Upload Pending" />;
      default: return <CloudOff className="w-4 h-4 text-gray-400" title="Not Uploaded" />;
    }
  };

  if (!settings) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow flex flex-col">
      <div className="mb-8 border-b border-gray-200 pb-6 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Test History</h1>
          <p className="text-gray-500 mt-2 text-sm uppercase tracking-widest font-bold">Admin Portal / Completed Assessments</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-sm border border-gray-200 shadow-sm mb-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search candidate name or reference..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-sm leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#E31837] focus:border-[#E31837] sm:text-sm"
            />
          </div>
          
          <div className="flex space-x-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'pass' | 'fail')}
              className="block pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-[#E31837] focus:border-[#E31837] sm:text-sm rounded-sm"
            >
              <option value="all">All Results</option>
              <option value="pass">Passed</option>
              <option value="fail">Failed</option>
            </select>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-100">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">From Date</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-sm sm:text-sm focus:ring-[#E31837] focus:border-[#E31837]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">To Date</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-sm sm:text-sm focus:ring-[#E31837] focus:border-[#E31837]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Min % Score</label>
            <input
              type="number"
              placeholder="0"
              min="0" max="100"
              value={minScore}
              onChange={(e) => setMinScore(e.target.value ? Number(e.target.value) : '')}
              className="block w-full px-3 py-2 border border-gray-300 rounded-sm sm:text-sm focus:ring-[#E31837] focus:border-[#E31837]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Max % Score</label>
            <input
              type="number"
              placeholder="100"
              min="0" max="100"
              value={maxScore}
              onChange={(e) => setMaxScore(e.target.value ? Number(e.target.value) : '')}
              className="block w-full px-3 py-2 border border-gray-300 rounded-sm sm:text-sm focus:ring-[#E31837] focus:border-[#E31837]"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-sm border border-gray-200 shadow-sm overflow-hidden flex-grow">
        {filteredSessions.length === 0 ? (
          <div className="p-12 text-center text-gray-500 flex flex-col items-center">
            <Clock className="w-12 h-12 text-gray-300 mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-1">No completed sessions found</p>
            <p className="text-sm">Adjust your filters or wait for completed assessments.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 border-b border-gray-200 uppercase tracking-wider text-[10px] font-bold text-gray-500">
                <tr>
                  <th className="px-4 py-3">Candidate & Ref</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-center">Score</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-center">Modules</th>
                  <th className="px-4 py-3 text-center" title="OneDrive / PDF / JSON">Artifacts</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSessions.map(session => {
                  const percentage = session.overallPercentage || 0;
                  const isPassed = session.passFailStatus === 'pass' || (session.passFailStatus !== 'fail' && percentage >= settings.passMark);
                  const attemptValues = Object.values(session.moduleAttempts) as any[];
                  const completedModules = attemptValues.filter((m: any) => m.status === 'completed').length;
                  const totalModules = Object.keys(session.moduleAttempts).length;
                  
                  return (
                    <tr key={session.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="font-semibold text-gray-900">{session.candidateName}</span>
                          <span className="text-[10px] text-gray-500 mt-1 uppercase tracking-widest font-bold">
                            {session.candidateReference}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap">
                        {session.completedAt ? new Date(session.completedAt).toLocaleString() : 'Unknown'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-bold text-gray-900">{percentage.toFixed(0)}%</span>
                        <div className="text-[9px] text-gray-500 uppercase tracking-widest mt-1">
                          {session.overallScore} Pts
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={classNames(
                          "inline-flex items-center px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest rounded-sm border",
                          isPassed ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'
                        )}>
                          {isPassed ? <CheckCircle2 className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
                          {isPassed ? 'Passed' : 'Failed'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-xs">
                        {completedModules} / {totalModules}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center space-x-2">
                          {getOneDriveStatusIcon(session.oneDriveUploadStatus)}
                          <FileText className="w-4 h-4 text-blue-600" title="PDF Ready" />
                          <FileJson className="w-4 h-4 text-purple-600" title="JSON Ready" />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                        {session.oneDriveUploadStatus === 'failed' && (
                          <Button variant="ghost" size="sm" onClick={() => handleRetryUpload(session)} title="Retry OneDrive Upload">
                            <CloudCog className="w-4 h-4 text-amber-600" />
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => setSessionToView(session)} title="View Result">
                          <Eye className="w-4 h-4 text-gray-600" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDownloadPdf(session)} title="Download PDF Report">
                          <FileText className="w-4 h-4 text-gray-600" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDownloadJson(session)} title="Download JSON Data">
                          <FileJson className="w-4 h-4 text-gray-600" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setSessionToDelete(session)} title="Delete Result">
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {sessionToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-sm shadow-xl max-w-md w-full p-6">
            <div className="flex items-center space-x-3 text-red-600 mb-4">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-lg font-bold">Delete Result</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete the result for <strong>{sessionToDelete.candidateName}</strong> ({sessionToDelete.candidateReference})? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <Button variant="outline" onClick={() => setSessionToDelete(null)}>Cancel</Button>
              <Button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white">Delete Result</Button>
            </div>
          </div>
        </div>
      )}

      {/* View Result Modal */}
      {sessionToView && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-sm shadow-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start border-b border-gray-200 pb-4 mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Result Details</h3>
                <p className="text-xs text-gray-500 uppercase tracking-widest font-bold mt-1">
                  {sessionToView.candidateName} / {sessionToView.candidateReference}
                </p>
              </div>
              <button onClick={() => setSessionToView(null)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-50 p-3 rounded-sm border border-gray-200">
                <span className="block text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Date</span>
                <span className="text-sm font-semibold text-gray-900">
                  {sessionToView.completedAt ? new Date(sessionToView.completedAt).toLocaleString() : 'N/A'}
                </span>
              </div>
              <div className="bg-gray-50 p-3 rounded-sm border border-gray-200">
                <span className="block text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Status</span>
                <span className={classNames(
                  "inline-flex items-center text-sm font-bold",
                  (sessionToView.overallPercentage || 0) >= settings.passMark ? 'text-green-700' : 'text-red-700'
                )}>
                  {(sessionToView.overallPercentage || 0) >= settings.passMark ? 'Passed' : 'Failed'}
                  <span className="text-gray-900 ml-2">({(sessionToView.overallPercentage || 0).toFixed(1)}%)</span>
                </span>
              </div>
            </div>

            <h4 className="text-sm font-bold uppercase tracking-widest text-gray-700 mb-3">Module Breakdown</h4>
            <div className="space-y-2 mb-6">
              {(Object.values(sessionToView.moduleAttempts) as any[]).map((attempt: any, idx: number) => (
                <div key={idx} className="flex justify-between items-center p-3 border border-gray-100 rounded-sm bg-gray-50">
                  <span className="text-sm font-medium text-gray-800">Module {idx + 1}</span>
                  <div className="flex items-center space-x-4">
                    <span className="text-xs text-gray-500 uppercase tracking-widest font-bold">
                      {attempt.score} / {attempt.totalQuestions}
                    </span>
                    <span className={classNames(
                      "text-xs font-bold w-12 text-right",
                      attempt.percentage >= settings.passMark ? 'text-green-600' : 'text-red-600'
                    )}>
                      {attempt.percentage.toFixed(0)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <Button variant="outline" onClick={() => handleDownloadJson(sessionToView)} className="space-x-2">
                <FileJson className="w-4 h-4" /> <span>JSON</span>
              </Button>
              <Button variant="primary" onClick={() => handleDownloadPdf(sessionToView)} className="space-x-2">
                <FileText className="w-4 h-4" /> <span>Download PDF</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

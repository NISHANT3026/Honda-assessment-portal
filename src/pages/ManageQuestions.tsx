import React, { useState, useEffect } from 'react';
import { DataService } from '../lib/data/DataService';
import { Module, Question } from '../lib/data/types';
import { Plus, Search, Filter, Edit, Trash2, Eye, EyeOff, LayoutTemplate } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { QuestionFormModal } from '../components/admin/QuestionFormModal';
import { Modal } from '../components/ui/Modal';

export function ManageQuestions() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModuleId, setSelectedModuleId] = useState<string>('all');
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [previewQuestion, setPreviewQuestion] = useState<Question | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setModules(DataService.getModules());
    setQuestions(DataService.getQuestions());
  };

  const filteredQuestions = questions.filter(q => {
    const matchesModule = selectedModuleId === 'all' || q.moduleId === selectedModuleId;
    const matchesSearch = q.questionText.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesModule && matchesSearch;
  });

  const handleAddQuestion = () => {
    setEditingQuestion(null);
    setIsFormOpen(true);
  };

  const handleEditQuestion = (question: Question) => {
    setEditingQuestion(question);
    setIsFormOpen(true);
  };

  const handleSaveQuestion = (questionData: Omit<Question, 'id'>) => {
    if (editingQuestion) {
      DataService.updateQuestion(editingQuestion.id, questionData);
    } else {
      DataService.createQuestion(questionData);
    }
    loadData();
    setIsFormOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (deleteConfirmId) {
      DataService.deleteQuestion(deleteConfirmId);
      loadData();
      setDeleteConfirmId(null);
    }
  };

  const handleToggleEnabled = (question: Question) => {
    DataService.updateQuestion(question.id, { enabled: !question.enabled });
    loadData();
  };

  const getModuleName = (moduleId: string) => {
    const mod = modules.find(m => m.id === moduleId);
    return mod ? mod.name : 'Unknown Module';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow flex flex-col">
      <div className="mb-8 border-b border-gray-200 pb-6 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Manage Questions</h1>
          <p className="text-gray-500 mt-2 text-sm uppercase tracking-widest font-bold">Admin Portal / Content Management</p>
        </div>
        <Button onClick={handleAddQuestion} variant="primary">
          <Plus className="w-4 h-4 mr-2" />
          Add Question
        </Button>
      </div>

      <div className="bg-white p-4 rounded-sm border border-gray-200 shadow-sm mb-6 flex flex-col md:flex-row gap-4">
        <div className="relative flex-grow">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search questions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-sm leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-[#E31837] focus:border-[#E31837] sm:text-sm"
          />
        </div>
        
        <div className="relative md:w-64 shrink-0">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Filter className="h-4 w-4 text-gray-400" />
          </div>
          <select
            value={selectedModuleId}
            onChange={(e) => setSelectedModuleId(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-sm leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-[#E31837] focus:border-[#E31837] sm:text-sm appearance-none"
          >
            <option value="all">All Modules</option>
            {modules.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-sm border border-gray-200 shadow-sm overflow-hidden flex-grow">
        {filteredQuestions.length === 0 ? (
          <div className="p-12 text-center text-gray-500 flex flex-col items-center">
            <LayoutTemplate className="w-12 h-12 text-gray-300 mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-1">No questions found</p>
            <p className="text-sm">Adjust your filters or add a new question to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 border-b border-gray-200 uppercase tracking-wider text-xs font-bold text-gray-500">
                <tr>
                  <th className="px-6 py-4 w-1/2">Question & Module</th>
                  <th className="px-6 py-4 text-center">Difficulty</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredQuestions.map(q => (
                  <tr key={q.id} className={`hover:bg-gray-50 transition-colors ${!q.enabled ? 'opacity-60' : ''}`}>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-900 line-clamp-2" title={q.questionText}>{q.questionText}</span>
                        <span className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-bold">
                          {getModuleName(q.moduleId)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex px-2 py-1 text-[10px] font-bold uppercase tracking-widest rounded-sm border ${
                        q.difficulty === 'easy' ? 'bg-green-50 text-green-700 border-green-200' :
                        q.difficulty === 'medium' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                        'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        {q.difficulty}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => handleToggleEnabled(q)}
                        className={`inline-flex items-center px-2 py-1 text-[10px] font-bold uppercase tracking-widest rounded-sm border transition-colors ${
                          q.enabled ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100' : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'
                        }`}
                        title={q.enabled ? "Click to disable" : "Click to enable"}
                      >
                        {q.enabled ? <Eye className="w-3 h-3 mr-1" /> : <EyeOff className="w-3 h-3 mr-1" />}
                        {q.enabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Button variant="ghost" size="sm" className="px-2" onClick={() => setPreviewQuestion(q)} title="Preview">
                        <LayoutTemplate className="w-4 h-4 text-gray-500 hover:text-blue-600" />
                      </Button>
                      <Button variant="ghost" size="sm" className="px-2" onClick={() => handleEditQuestion(q)} title="Edit">
                        <Edit className="w-4 h-4 text-gray-500 hover:text-green-600" />
                      </Button>
                      <Button variant="ghost" size="sm" className="px-2" onClick={() => setDeleteConfirmId(q.id)} title="Delete">
                        <Trash2 className="w-4 h-4 text-gray-500 hover:text-red-600" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <QuestionFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveQuestion}
        modules={modules}
        editingQuestion={editingQuestion}
      />

      <Modal isOpen={!!deleteConfirmId} onClose={() => setDeleteConfirmId(null)} title="Confirm Deletion">
        <div className="space-y-4">
          <p className="text-sm text-gray-700">
            Are you sure you want to delete this question? This action cannot be undone.
          </p>
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="ghost" onClick={() => setDeleteConfirmId(null)}>Cancel</Button>
            <Button variant="primary" onClick={handleDeleteConfirm}>Delete Question</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!previewQuestion} onClose={() => setPreviewQuestion(null)} title="Question Preview">
        {previewQuestion && (
          <div className="space-y-6">
            <div>
              <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs font-bold uppercase tracking-widest rounded-sm mb-4">
                {getModuleName(previewQuestion.moduleId)}
              </span>
              <h2 className="text-xl font-bold text-gray-900 leading-relaxed">
                {previewQuestion.questionText}
              </h2>
            </div>
            
            <div className="space-y-3">
              {previewQuestion.options.map((opt, idx) => {
                const isCorrect = opt === previewQuestion.correctAnswer;
                return (
                  <div key={idx} className={`block border p-4 rounded-sm transition-colors ${
                    isCorrect ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-white'
                  }`}>
                    <div className="flex items-center">
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center mr-4 shrink-0 ${
                        isCorrect ? 'border-green-600' : 'border-gray-300'
                      }`}>
                        {isCorrect && <div className="w-2.5 h-2.5 bg-green-600 rounded-full"></div>}
                      </div>
                      <span className={`text-sm md:text-base ${isCorrect ? 'text-green-900 font-semibold' : 'text-gray-700'}`}>
                        {opt}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
            
            {previewQuestion.explanation && (
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-sm mt-6">
                <p className="text-xs font-bold text-blue-800 uppercase tracking-widest mb-1">Explanation</p>
                <p className="text-sm text-blue-900">{previewQuestion.explanation}</p>
              </div>
            )}
            
            <div className="pt-4 flex justify-end border-t border-gray-100">
              <Button variant="secondary" onClick={() => setPreviewQuestion(null)}>Close Preview</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

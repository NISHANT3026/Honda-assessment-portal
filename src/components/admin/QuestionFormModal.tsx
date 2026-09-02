import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Module, Question } from '../../lib/data/types';
import { Plus, Trash2 } from 'lucide-react';

interface QuestionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (question: Omit<Question, 'id'>) => void;
  modules: Module[];
  editingQuestion: Question | null;
}

export function QuestionFormModal({ isOpen, onClose, onSave, modules, editingQuestion }: QuestionFormModalProps) {
  const [moduleId, setModuleId] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState<string[]>(['', '', '', '']);
  const [correctAnswerIndex, setCorrectAnswerIndex] = useState<number>(0);
  const [explanation, setExplanation] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    if (editingQuestion) {
      setModuleId(editingQuestion.moduleId);
      setQuestionText(editingQuestion.questionText);
      setOptions(editingQuestion.options);
      
      const correctIdx = editingQuestion.options.indexOf(editingQuestion.correctAnswer);
      setCorrectAnswerIndex(correctIdx >= 0 ? correctIdx : 0);
      
      setExplanation(editingQuestion.explanation || '');
      setDifficulty(editingQuestion.difficulty);
      setEnabled(editingQuestion.enabled);
    } else {
      setModuleId(modules.length > 0 ? modules[0].id : '');
      setQuestionText('');
      setOptions(['', '', '', '']);
      setCorrectAnswerIndex(0);
      setExplanation('');
      setDifficulty('medium');
      setEnabled(true);
    }
  }, [editingQuestion, isOpen, modules]);

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleAddOption = () => {
    setOptions([...options, '']);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) return;
    const newOptions = [...options];
    newOptions.splice(index, 1);
    setOptions(newOptions);
    if (correctAnswerIndex === index) {
      setCorrectAnswerIndex(0);
    } else if (correctAnswerIndex > index) {
      setCorrectAnswerIndex(correctAnswerIndex - 1);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!questionText.trim()) {
      alert("Question text is required.");
      return;
    }
    if (!moduleId) {
      alert("Module assignment is required.");
      return;
    }
    
    const validOptions = options.map(o => o.trim()).filter(o => o !== '');
    if (validOptions.length < 2) {
      alert("At least two non-empty options are required.");
      return;
    }

    if (!options[correctAnswerIndex] || !options[correctAnswerIndex].trim()) {
      alert("The selected correct answer cannot be empty.");
      return;
    }

    // Pass valid data up
    onSave({
      moduleId,
      questionText: questionText.trim(),
      options: options.map(o => o.trim()),
      correctAnswer: options[correctAnswerIndex].trim(),
      explanation: explanation.trim(),
      difficulty,
      enabled
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editingQuestion ? "Edit Question" : "Add Question"}>
      <form onSubmit={handleSubmit} className="space-y-6 max-h-[70vh] overflow-y-auto px-1">
        
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-1">
              Module <span className="text-[#E31837]">*</span>
            </label>
            <select
              value={moduleId}
              onChange={(e) => setModuleId(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] sm:text-sm"
            >
              <option value="" disabled>Select a Module</option>
              {modules.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-1">
              Question Text <span className="text-[#E31837]">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] sm:text-sm resize-none"
              placeholder="Enter the question here..."
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-bold text-gray-900 uppercase tracking-widest">
                Answer Options <span className="text-[#E31837]">*</span>
              </label>
              <Button type="button" variant="ghost" size="sm" onClick={handleAddOption} className="h-6 px-2 text-xs">
                <Plus className="w-3 h-3 mr-1" /> Add Option
              </Button>
            </div>
            
            <div className="space-y-2">
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="correctAnswer"
                    checked={correctAnswerIndex === idx}
                    onChange={() => setCorrectAnswerIndex(idx)}
                    className="w-4 h-4 text-[#E31837] focus:ring-[#E31837] border-gray-300"
                    title="Mark as correct answer"
                  />
                  <input
                    type="text"
                    required
                    value={opt}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    className="flex-grow px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] sm:text-sm"
                    placeholder={`Option ${idx + 1}`}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(idx)}
                    disabled={options.length <= 2}
                    className="p-2 text-gray-400 hover:text-[#E31837] disabled:opacity-50 disabled:hover:text-gray-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-gray-500 mt-1 font-medium">Select the radio button next to the correct answer.</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-1">
              Explanation (Optional)
            </label>
            <textarea
              rows={2}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] sm:text-sm resize-none"
              placeholder="Explain the correct answer..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-1">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as any)}
                className="w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] sm:text-sm"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            
            <div className="flex items-center pt-5">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => setEnabled(e.target.checked)}
                  className="w-4 h-4 text-[#E31837] focus:ring-[#E31837] border-gray-300 rounded-sm"
                />
                <span className="ml-2 text-sm text-gray-900 font-medium">Enabled (Visible in Test)</span>
              </label>
            </div>
          </div>
        </div>

        <div className="pt-4 flex justify-end space-x-3 border-t border-gray-100">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {editingQuestion ? 'Save Changes' : 'Add Question'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

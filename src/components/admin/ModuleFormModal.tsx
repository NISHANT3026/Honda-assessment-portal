import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Module } from '../../lib/data/types';

interface ModuleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (module: Omit<Module, 'id'>) => void;
  editingModule: Module | null;
  moduleCount: number;
}

export function ModuleFormModal({ isOpen, onClose, onSave, editingModule, moduleCount }: ModuleFormModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [timeLimit, setTimeLimit] = useState<number>(30);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    if (editingModule) {
      setName(editingModule.name);
      setDescription(editingModule.description);
      setQuestionCount(editingModule.questionCount);
      setTimeLimit(editingModule.timeLimit);
      setEnabled(editingModule.enabled);
    } else {
      setName('');
      setDescription('');
      setQuestionCount(10);
      setTimeLimit(30);
      setEnabled(true);
    }
  }, [editingModule, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      name: name.trim(),
      description: description.trim(),
      questionCount,
      timeLimit,
      enabled,
      order: editingModule ? editingModule.order : moduleCount + 1,
      status: 'published'
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editingModule ? "Edit Module" : "Add Module"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-1">
            Module Name <span className="text-[#E31837]">*</span>
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-1">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] sm:text-sm resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-1">
              Number of Questions
            </label>
            <input
              type="number"
              min="1"
              required
              value={questionCount}
              onChange={(e) => setQuestionCount(parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-1">
              Time Limit (mins)
            </label>
            <input
              type="number"
              min="1"
              required
              value={timeLimit}
              onChange={(e) => setTimeLimit(parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] sm:text-sm"
            />
          </div>
        </div>

        <div className="pt-2">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="w-4 h-4 text-[#E31837] focus:ring-[#E31837] border-gray-300 rounded-sm"
            />
            <span className="ml-2 text-sm text-gray-900 font-medium">Enabled</span>
          </label>
        </div>

        <div className="pt-4 flex justify-end space-x-3 border-t border-gray-100">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {editingModule ? 'Save Changes' : 'Add Module'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

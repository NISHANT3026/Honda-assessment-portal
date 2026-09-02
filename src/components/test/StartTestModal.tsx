import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { AlertTriangle, AlertCircle } from 'lucide-react';
import { TestSession } from '../../lib/data/types';
import { DataService } from '../../lib/data/DataService';

interface StartTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStart: (data: Partial<TestSession>) => void;
}

export function StartTestModal({ isOpen, onClose, onStart }: StartTestModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [reference, setReference] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (name.trim() && reference.trim()) {
      // Prevent duplicate candidate records
      const existingSessions = DataService.getSessions();
      const isDuplicate = existingSessions.some(
        s => s.candidateReference.toLowerCase() === reference.trim().toLowerCase()
      );
      
      if (isDuplicate) {
        setError(`A candidate with reference "${reference.trim()}" already has an assessment record.`);
        return;
      }
      
      setStep(2);
    }
  };

  const handleConfirm = () => {
    onStart({
      candidateName: name.trim(),
      candidateReference: reference.trim(),
      email: email.trim() || undefined,
      department: department.trim() || undefined
    });
    
    // Reset state
    setName('');
    setReference('');
    setEmail('');
    setDepartment('');
    setError(null);
    setStep(1);
  };

  const handleClose = () => {
    setStep(1);
    setError(null);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Start New Test Session">
      {step === 1 ? (
        <form onSubmit={handleNext} className="space-y-4">
          <p className="text-xs text-gray-500 mb-4 font-medium">
            Enter the candidate's details to initialize a new assessment session.
          </p>
          
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-sm flex items-start text-sm">
              <AlertCircle className="w-5 h-5 mr-2 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          
          <div>
            <label htmlFor="candidateName" className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-1">
              Candidate Name <span className="text-[#E31837]">*</span>
            </label>
            <input
              id="candidateName"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] focus:border-[#E31837] sm:text-sm"
              placeholder="e.g. Rahul Sharma"
            />
          </div>

          <div>
            <label htmlFor="candidateReference" className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-1">
              Candidate Reference / ID <span className="text-[#E31837]">*</span>
            </label>
            <input
              id="candidateReference"
              type="text"
              required
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] focus:border-[#E31837] sm:text-sm"
              placeholder="e.g. REF-2024-001"
            />
          </div>

          <div>
            <label htmlFor="candidateEmail" className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-1">
              Email Address (Optional)
            </label>
            <input
              id="candidateEmail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] focus:border-[#E31837] sm:text-sm"
              placeholder="e.g. rahul@example.com"
            />
          </div>

          <div>
            <label htmlFor="candidateDepartment" className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-1">
              Department / Job Role (Optional)
            </label>
            <input
              id="candidateDepartment"
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] focus:border-[#E31837] sm:text-sm"
              placeholder="e.g. Engineering"
            />
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <Button type="button" variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Continue
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-sm flex items-start">
            <AlertTriangle className="w-5 h-5 text-yellow-600 mr-3 shrink-0 mt-0.5" />
            <p className="text-sm text-yellow-800 font-medium">
              Please verify the candidate information before starting the assessment.
            </p>
          </div>

          <div className="bg-gray-50 border border-gray-200 p-4 rounded-sm space-y-3 text-sm">
            <div className="grid grid-cols-3 gap-2">
              <span className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Name:</span>
              <span className="col-span-2 font-semibold text-gray-900">{name}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Reference:</span>
              <span className="col-span-2 text-gray-900 font-mono text-xs">{reference}</span>
            </div>
            {email && (
              <div className="grid grid-cols-3 gap-2">
                <span className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Email:</span>
                <span className="col-span-2 text-gray-900">{email}</span>
              </div>
            )}
            {department && (
              <div className="grid grid-cols-3 gap-2">
                <span className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Role:</span>
                <span className="col-span-2 text-gray-900">{department}</span>
              </div>
            )}
          </div>

          <div className="pt-2 flex justify-end space-x-3">
            <Button type="button" variant="ghost" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button type="button" variant="primary" onClick={handleConfirm}>
              Confirm & Start
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

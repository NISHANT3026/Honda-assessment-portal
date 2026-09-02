import React, { useState, useEffect } from 'react';
import { DataService } from '../lib/data/DataService';
import { AppSettings, Module } from '../lib/data/types';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Settings, Save, AlertTriangle, Edit, GripVertical, Eye, EyeOff, Plus, ArrowUp, ArrowDown } from 'lucide-react';
import { ModuleFormModal } from '../components/admin/ModuleFormModal';

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'general' | 'modules' | 'system'>('general');
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isModuleModalOpen, setIsModuleModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setSettings(DataService.getSettings());
    setModules(DataService.getModules());
  };

  const handleSettingsChange = (key: keyof AppSettings, value: any) => {
    if (settings) {
      setSettings({ ...settings, [key]: value });
    }
  };

  const saveSettings = () => {
    if (settings) {
      DataService.updateSettings(settings);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
      
      // Force a reload of the page to apply title changes globally (simplified for MVP)
      if (settings.assessmentTitle !== DataService.getSettings().assessmentTitle) {
        window.location.reload();
      }
    }
  };

  const handleResetData = () => {
    DataService.resetDB();
    loadData();
    setIsResetModalOpen(false);
  };

  const handleAddModule = () => {
    setEditingModule(null);
    setIsModuleModalOpen(true);
  };

  const handleEditModule = (mod: Module) => {
    setEditingModule(mod);
    setIsModuleModalOpen(true);
  };

  const handleSaveModule = (modData: Omit<Module, 'id'>) => {
    if (editingModule) {
      DataService.updateModule(editingModule.id, modData);
    } else {
      DataService.createModule(modData);
    }
    loadData();
    setIsModuleModalOpen(false);
  };

  const handleToggleModule = (mod: Module) => {
    DataService.updateModule(mod.id, { enabled: !mod.enabled });
    loadData();
  };

  const handleMoveModule = (index: number, direction: -1 | 1) => {
    if ((direction === -1 && index === 0) || (direction === 1 && index === modules.length - 1)) return;
    
    const newModules = [...modules];
    const temp = newModules[index];
    newModules[index] = newModules[index + direction];
    newModules[index + direction] = temp;
    
    // Update order values and save
    newModules.forEach((m, i) => {
      DataService.updateModule(m.id, { order: i + 1 });
    });
    
    loadData();
  };

  if (!settings) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow flex flex-col">
      <div className="mb-8 border-b border-gray-200 pb-6 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">System Settings</h1>
          <p className="text-gray-500 mt-2 text-sm uppercase tracking-widest font-bold">Admin Portal / Configuration</p>
        </div>
        {activeTab !== 'modules' && (
          <Button variant="primary" onClick={saveSettings} className="relative">
            <Save className="w-4 h-4 mr-2" />
            {isSaved ? 'Saved!' : 'Save Settings'}
          </Button>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-64 shrink-0">
          <nav className="flex flex-col space-y-1">
            {[
              { id: 'general', label: 'General Settings' },
              { id: 'modules', label: 'Module Management' },
              { id: 'system', label: 'System & Storage' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-3 text-left text-sm font-bold uppercase tracking-widest rounded-sm transition-colors ${
                  activeTab === tab.id 
                    ? 'bg-red-50 text-[#E31837] border-l-4 border-[#E31837]' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 border-l-4 border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex-grow bg-white border border-gray-200 rounded-sm shadow-sm">
          {activeTab === 'general' && (
            <div className="p-8 space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">General Configuration</h2>
              
              <div className="space-y-4 max-w-2xl">
                <div>
                  <label className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-1">
                    Assessment Title
                  </label>
                  <input
                    type="text"
                    value={settings.assessmentTitle}
                    onChange={(e) => handleSettingsChange('assessmentTitle', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-1">
                    Pass Mark Percentage
                  </label>
                  <div className="flex items-center">
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={settings.passMark}
                      onChange={(e) => handleSettingsChange('passMark', parseInt(e.target.value) || 0)}
                      className="w-32 px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] sm:text-sm"
                    />
                    <span className="ml-2 text-gray-500 font-bold">%</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-2 mt-6 border-t pt-6">
                    Question Display Mode
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        checked={settings.questionDisplayMode === 'single'}
                        onChange={() => handleSettingsChange('questionDisplayMode', 'single')}
                        className="w-4 h-4 text-[#E31837] focus:ring-[#E31837] border-gray-300"
                      />
                      <span className="ml-2 text-sm text-gray-900">Single Question (Wizard style)</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        checked={settings.questionDisplayMode === 'all'}
                        onChange={() => handleSettingsChange('questionDisplayMode', 'all')}
                        className="w-4 h-4 text-[#E31837] focus:ring-[#E31837] border-gray-300"
                      />
                      <span className="ml-2 text-sm text-gray-900">All Questions (Scrolling list)</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-2 mt-6 border-t pt-6">
                    Post-Submission Review
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={settings.showExplanations}
                      onChange={(e) => handleSettingsChange('showExplanations', e.target.checked)}
                      className="w-4 h-4 text-[#E31837] focus:ring-[#E31837] border-gray-300 rounded-sm"
                    />
                    <span className="ml-2 text-sm text-gray-900">Show explanations on the review screen</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'modules' && (
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Module Configuration</h2>
                <Button variant="outline" size="sm" onClick={handleAddModule}>
                  <Plus className="w-4 h-4 mr-2" /> Add Module
                </Button>
              </div>

              <div className="border border-gray-200 rounded-sm overflow-hidden">
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 border-b border-gray-200 uppercase tracking-wider text-xs font-bold text-gray-500">
                    <tr>
                      <th className="px-6 py-4 w-12">Order</th>
                      <th className="px-6 py-4">Module Name</th>
                      <th className="px-6 py-4 text-center">Settings</th>
                      <th className="px-6 py-4 text-center">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {modules.map((m, idx) => (
                      <tr key={m.id} className="hover:bg-gray-50 bg-white">
                        <td className="px-4 py-4 text-center">
                          <div className="flex flex-col items-center space-y-1">
                            <button 
                              onClick={() => handleMoveModule(idx, -1)}
                              disabled={idx === 0}
                              className="text-gray-400 hover:text-gray-900 disabled:opacity-30"
                            >
                              <ArrowUp className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleMoveModule(idx, 1)}
                              disabled={idx === modules.length - 1}
                              className="text-gray-400 hover:text-gray-900 disabled:opacity-30"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-semibold text-gray-900">{m.name}</td>
                        <td className="px-6 py-4 text-center text-xs">
                          {m.questionCount} Qs • {m.timeLimit}m
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button 
                            onClick={() => handleToggleModule(m)}
                            className={`inline-flex items-center px-2 py-1 text-[10px] font-bold uppercase tracking-widest rounded-sm border transition-colors ${
                              m.enabled ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-gray-100 text-gray-500 border-gray-200'
                            }`}
                          >
                            {m.enabled ? <Eye className="w-3 h-3 mr-1" /> : <EyeOff className="w-3 h-3 mr-1" />}
                            {m.enabled ? 'Enabled' : 'Disabled'}
                          </button>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Button variant="ghost" size="sm" onClick={() => handleEditModule(m)}>
                            <Edit className="w-4 h-4 mr-1" /> Edit
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'system' && (
            <div className="p-8 space-y-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">System & Storage</h2>
              
              <div className="space-y-6 max-w-2xl">
                <div>
                  <label className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-2">
                    Database Storage Mode
                  </label>
                  <select
                    value={settings.storageMode}
                    onChange={(e) => handleSettingsChange('storageMode', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] sm:text-sm"
                  >
                    <option value="local">Local Mock Storage (Browser Memory)</option>
                    <option value="backend">Firebase / Cloud SQL (Placeholder)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-900 uppercase tracking-widest mb-2 mt-4">
                    OneDrive Upload Mode
                  </label>
                  <select
                    value={settings.oneDriveMode}
                    onChange={(e) => handleSettingsChange('oneDriveMode', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E31837] sm:text-sm"
                  >
                    <option value="mock">Mock Upload (Simulation)</option>
                    <option value="graph">Microsoft Graph API (Placeholder)</option>
                  </select>
                </div>

                <div className="border-t border-gray-200 pt-8 mt-8">
                  <h3 className="text-lg font-bold text-red-600 mb-2 flex items-center">
                    <AlertTriangle className="w-5 h-5 mr-2" />
                    Danger Zone
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Resetting demo data will wipe all candidate sessions, results, and custom questions, restoring the database to its initial mock state.
                  </p>
                  <Button variant="outline" onClick={() => setIsResetModalOpen(true)} className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700">
                    Reset Demo Data
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <ModuleFormModal 
        isOpen={isModuleModalOpen} 
        onClose={() => setIsModuleModalOpen(false)}
        onSave={handleSaveModule}
        editingModule={editingModule}
        moduleCount={modules.length}
      />

      <Modal isOpen={isResetModalOpen} onClose={() => setIsResetModalOpen(false)} title="Reset Demo Data">
        <div className="space-y-4">
          <div className="bg-red-50 p-4 border border-red-200 rounded-sm flex items-start">
            <AlertTriangle className="w-5 h-5 text-red-600 mr-3 shrink-0 mt-0.5" />
            <p className="text-sm text-red-800 font-medium">
              Are you absolutely sure? This will delete all current sessions and custom questions, resetting the app to its original state.
            </p>
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="ghost" onClick={() => setIsResetModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleResetData}>Confirm Reset</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

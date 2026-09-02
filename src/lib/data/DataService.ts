import { Module, Question, TestSession, Result, DatabaseSchema, AppSettings } from './types';
import { mockModules, mockQuestions, mockSessions, mockResults, defaultSettings } from './seedData';

const DB_KEY = 'honda_assessment_db';

/**
 * TODO [DATA_PRIVACY]: Implement a data-retention policy on the backend.
 * Personal Identifiable Information (PII) like candidateName should be 
 * anonymized or permanently deleted after a configured period (e.g., 90 days).
 * 
 * TODO [PRODUCTION_READY]: Migrate from `localStorage` to the secure backend (e.g., Postgres / Graph).
 */
export class DataService {
  /**
   * Initialize the mock database in localStorage if it doesn't exist.
   */
  static initDB(): void {
    const existing = localStorage.getItem(DB_KEY);
    if (!existing) {
      this.resetDB();
    } else {
      // Migration: Add settings if missing from older DB
      const data = JSON.parse(existing);
      if (!data.settings) {
        data.settings = defaultSettings;
        localStorage.setItem(DB_KEY, JSON.stringify(data));
      }
    }
  }

  static resetDB(): void {
    const initialData: DatabaseSchema = {
      settings: defaultSettings,
      modules: mockModules,
      questions: mockQuestions,
      sessions: mockSessions,
      results: mockResults,
    };
    localStorage.setItem(DB_KEY, JSON.stringify(initialData));
  }

  private static getDB(): DatabaseSchema {
    this.initDB();
    const data = localStorage.getItem(DB_KEY);
    return data ? JSON.parse(data) : { settings: defaultSettings, modules: [], questions: [], sessions: [], results: [] };
  }

  private static saveDB(data: DatabaseSchema): void {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
  }

  // --- SETTINGS ---
  static getSettings(): AppSettings {
    return this.getDB().settings;
  }

  static updateSettings(updates: Partial<AppSettings>): AppSettings {
    const db = this.getDB();
    db.settings = { ...db.settings, ...updates };
    this.saveDB(db);
    return db.settings;
  }

  // --- MODULES ---

  static getModules(): Module[] {
    return this.getDB().modules.sort((a, b) => a.order - b.order);
  }

  static getModule(id: string): Module | undefined {
    return this.getDB().modules.find(m => m.id === id);
  }

  static createModule(module: Omit<Module, 'id'>): Module {
    const db = this.getDB();
    const newModule: Module = {
      ...module,
      id: `mod-${Date.now()}`,
    };
    db.modules.push(newModule);
    this.saveDB(db);
    return newModule;
  }

  static updateModule(id: string, updates: Partial<Module>): Module | null {
    const db = this.getDB();
    const index = db.modules.findIndex(m => m.id === id);
    if (index === -1) return null;
    
    db.modules[index] = { ...db.modules[index], ...updates };
    this.saveDB(db);
    return db.modules[index];
  }

  static deleteModule(id: string): boolean {
    const db = this.getDB();
    const filtered = db.modules.filter(m => m.id !== id);
    if (filtered.length === db.modules.length) return false;
    
    db.modules = filtered;
    // Also delete associated questions
    db.questions = db.questions.filter(q => q.moduleId !== id);
    this.saveDB(db);
    return true;
  }

  // --- QUESTIONS ---

  static getQuestions(moduleId?: string): Question[] {
    const db = this.getDB();
    if (moduleId) {
      return db.questions.filter(q => q.moduleId === moduleId);
    }
    return db.questions;
  }

  static createQuestion(question: Omit<Question, 'id'>): Question {
    const db = this.getDB();
    const newQuestion: Question = {
      ...question,
      id: `q-${Date.now()}`,
    };
    db.questions.push(newQuestion);
    this.saveDB(db);
    return newQuestion;
  }

  static updateQuestion(id: string, updates: Partial<Question>): Question | null {
    const db = this.getDB();
    const index = db.questions.findIndex(q => q.id === id);
    if (index === -1) return null;
    
    db.questions[index] = { ...db.questions[index], ...updates };
    this.saveDB(db);
    return db.questions[index];
  }

  static deleteQuestion(id: string): boolean {
    const db = this.getDB();
    const filtered = db.questions.filter(q => q.id !== id);
    if (filtered.length === db.questions.length) return false;
    
    db.questions = filtered;
    this.saveDB(db);
    return true;
  }

  // --- TEST SESSIONS ---

  static getSessions(): TestSession[] {
    return this.getDB().sessions;
  }

  static getSession(id: string): TestSession | undefined {
    return this.getDB().sessions.find(s => s.id === id);
  }

  static createSession(session: Omit<TestSession, 'id'>): TestSession {
    const db = this.getDB();
    const newSession: TestSession = {
      ...session,
      id: `session-${Date.now()}`,
    };
    db.sessions.push(newSession);
    this.saveDB(db);
    return newSession;
  }

  static updateSession(id: string, updates: Partial<TestSession>): TestSession | null {
    const db = this.getDB();
    const index = db.sessions.findIndex(s => s.id === id);
    if (index === -1) return null;
    
    db.sessions[index] = { ...db.sessions[index], ...updates };
    this.saveDB(db);
    return db.sessions[index];
  }

  static deleteSession(id: string): boolean {
    const db = this.getDB();
    const filtered = db.sessions.filter(s => s.id !== id);
    if (filtered.length === db.sessions.length) return false;
    
    db.sessions = filtered;
    this.saveDB(db);
    return true;
  }

  // --- RESULTS ---

  static getResults(): Result[] {
    // Return sorted by completedAt descending
    return this.getDB().results.sort((a, b) => 
      new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
  }

  static getResult(id: string): Result | undefined {
    return this.getDB().results.find(r => r.id === id);
  }

  static createResult(result: Omit<Result, 'id'>): Result {
    const db = this.getDB();
    const newResult: Result = {
      ...result,
      id: `res-${Date.now()}`,
    };
    db.results.push(newResult);
    this.saveDB(db);
    return newResult;
  }
}

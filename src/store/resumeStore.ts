import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Resume, AppSettings, ResumeStoreState } from '../types/resume';
import { createSampleResume, createBlankResume } from '../utils/sampleResume';

interface ResumeActions {
  // Resume CRUD
  createResume: (title?: string, templateId?: string, isSample?: boolean) => string;
  updateResume: (id: string, updates: Partial<Resume>) => void;
  deleteResume: (id: string) => void;
  duplicateResume: (id: string) => string;
  renameResume: (id: string, title: string) => void;
  toggleFavorite: (id: string) => void;
  setActiveResumeId: (id: string | null) => void;
  
  // Undo/Redo actions
  undo: (resumeId: string) => void;
  redo: (resumeId: string) => void;
  canUndo: (resumeId: string) => boolean;
  canRedo: (resumeId: string) => boolean;
  
  // Settings Actions
  setTheme: (theme: AppSettings['theme']) => void;
  setFontSize: (size: AppSettings['fontSize']) => void;
  
  // Data actions
  exportAllData: () => string;
  restoreAllData: (jsonData: string) => boolean;
}

type ResumeStore = ResumeStoreState & ResumeActions;

const HISTORY_LIMIT = 25;

export const useResumeStore = create<ResumeStore>()(
  persist(
    (set, get) => ({
      // Initial state
      resumes: [],
      activeResumeId: null,
      settings: {
        theme: 'system',
        fontSize: 'medium',
      },
      undoHistory: {},
      redoHistory: {},

      // Resume Actions
      createResume: (title, templateId, isSample = false) => {
        const id = 'resume_' + Math.random().toString(36).substring(2, 11);
        const newResume = isSample 
          ? createSampleResume(id, title)
          : createBlankResume(id, title);
        
        if (templateId) {
          newResume.templateId = templateId;
        }

        set((state) => ({
          resumes: [newResume, ...state.resumes],
          activeResumeId: id,
        }));

        return id;
      },

      updateResume: (id, updates) => {
        const state = get();
        const currentResume = state.resumes.find(r => r.id === id);
        if (!currentResume) return;

        // Create a deep copy of current resume for undo history
        const resumeCopy = JSON.parse(JSON.stringify(currentResume));

        // Update resume
        const updatedResume = {
          ...currentResume,
          ...updates,
          updatedAt: new Date().toISOString(),
        };

        // Merge sectionOrder if modified
        if (updates.personalInfo || updates.education || updates.workExperience || 
            updates.projects || updates.skills || updates.certifications || 
            updates.achievements || updates.languages || updates.interests || 
            updates.references || updates.socialLinks || updates.internships) {
          // If we update sections, we can do some validations or calculations here (like completion percentage)
        }

        // Calculate completion percentage
        updatedResume.completionPercentage = calculateCompletion(updatedResume);

        // Update history
        const currentUndo = state.undoHistory[id] || [];
        const newUndo = [resumeCopy, ...currentUndo].slice(0, HISTORY_LIMIT);

        set((state) => ({
          resumes: state.resumes.map(r => r.id === id ? updatedResume : r),
          undoHistory: {
            ...state.undoHistory,
            [id]: newUndo,
          },
          // Clear redo history on fresh action
          redoHistory: {
            ...state.redoHistory,
            [id]: [],
          }
        }));
      },

      deleteResume: (id) => {
        set((state) => {
          const newResumes = state.resumes.filter(r => r.id !== id);
          
          // Clean history
          const newUndoHistory = { ...state.undoHistory };
          const newRedoHistory = { ...state.redoHistory };
          delete newUndoHistory[id];
          delete newRedoHistory[id];

          return {
            resumes: newResumes,
            activeResumeId: state.activeResumeId === id ? (newResumes[0]?.id || null) : state.activeResumeId,
            undoHistory: newUndoHistory,
            redoHistory: newRedoHistory,
          };
        });
      },

      duplicateResume: (id) => {
        const state = get();
        const original = state.resumes.find(r => r.id === id);
        if (!original) return '';

        const newId = 'resume_' + Math.random().toString(36).substring(2, 11);
        const duplicate: Resume = JSON.parse(JSON.stringify(original));
        
        duplicate.id = newId;
        duplicate.title = `${original.title} (Copy)`;
        duplicate.createdAt = new Date().toISOString();
        duplicate.updatedAt = new Date().toISOString();
        duplicate.isFavorite = false;

        set((state) => ({
          resumes: [duplicate, ...state.resumes],
          activeResumeId: newId,
        }));

        return newId;
      },

      renameResume: (id, title) => {
        set((state) => ({
          resumes: state.resumes.map(r => 
            r.id === id 
              ? { ...r, title, updatedAt: new Date().toISOString() } 
              : r
          ),
        }));
      },

      toggleFavorite: (id) => {
        set((state) => ({
          resumes: state.resumes.map(r => 
            r.id === id 
              ? { ...r, isFavorite: !r.isFavorite, updatedAt: new Date().toISOString() } 
              : r
          ),
        }));
      },

      setActiveResumeId: (id) => {
        set({ activeResumeId: id });
      },

      // Undo/Redo operations
      undo: (resumeId) => {
        const state = get();
        const history = state.undoHistory[resumeId] || [];
        if (history.length === 0) return;

        const currentResume = state.resumes.find(r => r.id === resumeId);
        if (!currentResume) return;

        const previousState = history[0];
        const remainingHistory = history.slice(1);

        // Put current into redo stack
        const currentRedo = state.redoHistory[resumeId] || [];
        const newRedo = [JSON.parse(JSON.stringify(currentResume)), ...currentRedo].slice(0, HISTORY_LIMIT);

        set((state) => ({
          resumes: state.resumes.map(r => r.id === resumeId ? previousState : r),
          undoHistory: {
            ...state.undoHistory,
            [resumeId]: remainingHistory,
          },
          redoHistory: {
            ...state.redoHistory,
            [resumeId]: newRedo,
          }
        }));
      },

      redo: (resumeId) => {
        const state = get();
        const history = state.redoHistory[resumeId] || [];
        if (history.length === 0) return;

        const currentResume = state.resumes.find(r => r.id === resumeId);
        if (!currentResume) return;

        const nextState = history[0];
        const remainingHistory = history.slice(1);

        // Put current back into undo stack
        const currentUndo = state.undoHistory[resumeId] || [];
        const newUndo = [JSON.parse(JSON.stringify(currentResume)), ...currentUndo].slice(0, HISTORY_LIMIT);

        set((state) => ({
          resumes: state.resumes.map(r => r.id === resumeId ? nextState : r),
          undoHistory: {
            ...state.undoHistory,
            [resumeId]: newUndo,
          },
          redoHistory: {
            ...state.redoHistory,
            [resumeId]: remainingHistory,
          }
        }));
      },

      canUndo: (resumeId) => {
        const history = get().undoHistory[resumeId];
        return !!history && history.length > 0;
      },

      canRedo: (resumeId) => {
        const history = get().redoHistory[resumeId];
        return !!history && history.length > 0;
      },

      // Settings
      setTheme: (theme) => {
        set((state) => ({
          settings: { ...state.settings, theme }
        }));
      },

      setFontSize: (fontSize) => {
        set((state) => ({
          settings: { ...state.settings, fontSize }
        }));
      },

      // Backup/Restore
      exportAllData: () => {
        const state = get();
        const dataToExport = {
          resumes: state.resumes,
          settings: state.settings,
        };
        return JSON.stringify(dataToExport);
      },

      restoreAllData: (jsonData) => {
        try {
          const parsed = JSON.parse(jsonData);
          if (parsed && Array.isArray(parsed.resumes) && parsed.settings) {
            set({
              resumes: parsed.resumes,
              settings: parsed.settings,
              activeResumeId: parsed.resumes[0]?.id || null,
              undoHistory: {},
              redoHistory: {},
            });
            return true;
          }
          return false;
        } catch (error) {
          console.error('Failed to parse backup data:', error);
          return false;
        }
      },
    }),
    {
      name: 'resume-builder-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        resumes: state.resumes,
        settings: state.settings,
      }), // only persist resumes and settings, not history stacks to keep storage footprint light
    }
  )
);

// Helper function to calculate resume completion percentage
function calculateCompletion(resume: Resume): number {
  let score = 0;
  let totalWeights = 0;

  const addWeight = (value: any, weight: number) => {
    totalWeights += weight;
    if (value) {
      if (Array.isArray(value) && value.length > 0) {
        score += weight;
      } else if (typeof value === 'object' && Object.values(value).some(v => !!v)) {
        // checks if personalInfo has some values
        let filledCount = Object.values(value).filter(v => !!v).length;
        let totalCount = Object.values(value).length;
        score += weight * (filledCount / totalCount);
      } else if (typeof value === 'string' && value.trim().length > 0) {
        score += weight;
      }
    }
  };

  addWeight(resume.personalInfo.name, 15);
  addWeight(resume.personalInfo.email, 10);
  addWeight(resume.personalInfo.phone, 10);
  addWeight(resume.personalInfo.address, 5);
  addWeight(resume.personalInfo.title, 10);
  addWeight(resume.personalInfo.summary, 15);
  
  // Social links
  addWeight(resume.socialLinks.linkedin || resume.socialLinks.github || resume.socialLinks.portfolio, 5);
  
  // Sections
  addWeight(resume.workExperience, 15);
  addWeight(resume.education, 10);
  addWeight(resume.skills, 10);
  addWeight(resume.projects, 10);
  addWeight(resume.certifications, 5);
  addWeight(resume.languages, 5);

  return Math.round((score / totalWeights) * 100);
}

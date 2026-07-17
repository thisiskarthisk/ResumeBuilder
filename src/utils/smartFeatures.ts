import { Resume } from '../types/resume';

export interface AlertItem {
  id: string;
  type: 'info' | 'warning' | 'suggestion';
  message: string;
  section: string;
}

export interface SmartReport {
  completionPercentage: number;
  alerts: AlertItem[];
  atsSuggestions: string[];
  writingTips: string[];
}

export const analyzeResume = (resume: Resume): SmartReport => {
  const alerts: AlertItem[] = [];
  const atsSuggestions: string[] = [];
  const writingTips: string[] = [];
  
  // 1. Check Missing Info
  const p = resume.personalInfo;
  if (!p.name.trim()) {
    alerts.push({
      id: 'missing-name',
      type: 'warning',
      message: 'Full Name is missing. This is required for any resume.',
      section: 'personalInfo',
    });
  }
  if (!p.email.trim()) {
    alerts.push({
      id: 'missing-email',
      type: 'warning',
      message: 'Email address is missing. Recruiter contact rate will drop to zero.',
      section: 'personalInfo',
    });
  }
  if (!p.phone.trim()) {
    alerts.push({
      id: 'missing-phone',
      type: 'warning',
      message: 'Phone number is missing. Recruiters prefer direct calling for screenings.',
      section: 'personalInfo',
    });
  }
  if (!p.title.trim()) {
    alerts.push({
      id: 'missing-title',
      type: 'info',
      message: 'Add a professional title (e.g. "Software Engineer") to clarify your role.',
      section: 'personalInfo',
    });
  }
  if (!p.summary.trim()) {
    alerts.push({
      id: 'missing-summary',
      type: 'suggestion',
      message: 'Write a brief professional summary. It is the first thing recruiters read.',
      section: 'personalInfo',
    });
  }

  // Check section arrays
  if (resume.workExperience.length === 0) {
    alerts.push({
      id: 'empty-experience',
      type: 'warning',
      message: 'No work experience added. Consider adding internship, freelance or freelance roles.',
      section: 'workExperience',
    });
  }
  if (resume.skills.length === 0) {
    alerts.push({
      id: 'empty-skills',
      type: 'warning',
      message: 'Skills list is empty. Modern resumes require searchable skill keywords.',
      section: 'skills',
    });
  }
  if (resume.education.length === 0) {
    alerts.push({
      id: 'empty-education',
      type: 'warning',
      message: 'Education history is missing. Recruiters look for degrees or equivalent learning.',
      section: 'education',
    });
  }
  if (resume.projects.length === 0) {
    alerts.push({
      id: 'empty-projects',
      type: 'suggestion',
      message: 'Add 1 or 2 key projects to show practical application of your skills.',
      section: 'projects',
    });
  }

  // 2. ATS Suggestions
  if (resume.templateId !== 'ats') {
    atsSuggestions.push('For strict online submissions, use the "ATS Optimizer" template which is optimized for standard parsers.');
  } else {
    atsSuggestions.push('You are using the ATS-Friendly template. Good job! Keep your text format clean.');
  }

  if (p.photo) {
    atsSuggestions.push('Avoid using photos on resumes for US/UK job applications as many systems automatically reject them to prevent bias.');
  }
  
  if (resume.workExperience.some(w => w.description.length > 0 && w.description.split('\n').length === 1)) {
    atsSuggestions.push('Use bullet points in work experience descriptions rather than single long paragraphs for better readability.');
  }

  // Check action verbs
  const actionVerbs = ['managed', 'led', 'developed', 'created', 'designed', 'optimized', 'accelerated', 'built', 'spearheaded', 'implemented', 'reduced', 'increased'];
  const hasActionVerbs = resume.workExperience.some(w => 
    actionVerbs.some(verb => w.description.toLowerCase().includes(verb))
  );
  if (!hasActionVerbs && resume.workExperience.length > 0) {
    writingTips.push('Start your job descriptions with strong action verbs (e.g. Led, Designed, Built) instead of passive phrases like "Responsible for..."');
  } else {
    writingTips.push('Good work using active words in your experiences!');
  }

  // Check metrics (quantifiable numbers like %, $, etc.)
  const hasNumbers = resume.workExperience.some(w => 
    /\d+%|\d+\s*percent|\$\d+|\d+\s*million|\d+\s*k/i.test(w.description)
  );
  if (!hasNumbers && resume.workExperience.length > 0) {
    writingTips.push('Quantify your achievements! Add concrete metrics where possible (e.g., "boosted speed by 40%", "managed $10k budget", "led 5 engineers").');
  }

  // Recommendations for general improvement
  if (resume.skills.length > 0 && resume.skills.length < 5) {
    writingTips.push('Add at least 5 key skills to hit search matching index thresholds on major job boards.');
  }
  
  if (resume.certifications.length === 0) {
    writingTips.push('Do you have industry certifications? Add them in the Certifications section to validate your training.');
  }

  return {
    completionPercentage: resume.completionPercentage || 0,
    alerts,
    atsSuggestions,
    writingTips,
  };
};

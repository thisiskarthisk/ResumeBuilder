export interface PersonalInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
  photo?: string; // base64 or local URI
  title: string; // e.g. Senior Software Engineer
  summary: string;
}

export interface SocialLinks {
  linkedin: string;
  github: string;
  portfolio: string;
}

export interface EducationEntry {
  id: string;
  school: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  description: string;
  isCurrent: boolean;
}

export interface WorkExperienceEntry {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  isCurrent: boolean;
}

export interface InternshipEntry {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  isCurrent: boolean;
}

export interface ProjectEntry {
  id: string;
  name: string;
  role: string;
  url: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface SkillEntry {
  id: string;
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Expert' | 'Expert/Lead';
}

export interface CertificationEntry {
  id: string;
  name: string;
  issuer: string;
  date: string;
  url: string;
}

export interface AchievementEntry {
  id: string;
  title: string;
  description: string;
  date: string;
}

export interface LanguageEntry {
  id: string;
  name: string;
  proficiency: 'Basic' | 'Conversational' | 'Fluent' | 'Native';
}

export interface InterestEntry {
  id: string;
  name: string;
}

export interface ReferenceEntry {
  id: string;
  name: string;
  company: string;
  position: string;
  email: string;
  phone: string;
}

export interface Resume {
  id: string;
  title: string;
  templateId: string;
  createdAt: string;
  updatedAt: string;
  isFavorite: boolean;
  completionPercentage?: number;
  
  personalInfo: PersonalInfo;
  socialLinks: SocialLinks;
  education: EducationEntry[];
  workExperience: WorkExperienceEntry[];
  internships: InternshipEntry[];
  projects: ProjectEntry[];
  skills: SkillEntry[];
  certifications: CertificationEntry[];
  achievements: AchievementEntry[];
  languages: LanguageEntry[];
  interests: InterestEntry[];
  references: ReferenceEntry[];
  
  sectionOrder: string[]; // e.g. ['personalInfo', 'workExperience', 'education', ...]
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  fontSize: 'small' | 'medium' | 'large';
}

export interface ResumeStoreState {
  resumes: Resume[];
  activeResumeId: string | null;
  settings: AppSettings;
  undoHistory: { [resumeId: string]: Resume[] };
  redoHistory: { [resumeId: string]: Resume[] };
}

export type TemplateId = 
  | 'modern'
  | 'ats'
  | 'professional'
  | 'creative'
  | 'minimal'
  | 'executive'
  | 'student'
  | 'fresher';

export interface ResumeTemplate {
  id: TemplateId;
  name: string;
  description: string;
  thumbnail: string; // SVG path or representation
}

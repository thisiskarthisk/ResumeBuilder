import { Resume } from '../types/resume';

export const createSampleResume = (id: string, title = 'Sample Resume - Software Engineer'): Resume => ({
  id,
  title,
  templateId: 'modern',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  isFavorite: true,
  personalInfo: {
    name: 'Alex Carter',
    email: 'alex.carter@email.com',
    phone: '+1 (555) 234-5678',
    address: 'San Francisco, CA',
    photo: '', // Start empty, can be uploaded by user
    title: 'Senior Frontend Engineer',
    summary: 'Innovative and detail-oriented Frontend Engineer with 5+ years of experience building highly responsive web applications. Expert in React, React Native, TypeScript, and modern CSS frameworks. Passionate about web performance, design systems, and creating accessible, premium user experiences.',
  },
  socialLinks: {
    linkedin: 'linkedin.com/in/alexcarter-dev',
    github: 'github.com/alexcarter',
    portfolio: 'alexcarter.dev',
  },
  education: [
    {
      id: 'edu-1',
      school: 'University of California, Berkeley',
      degree: 'Bachelor of Science',
      fieldOfStudy: 'Computer Science',
      startDate: '2016-09',
      endDate: '2020-05',
      description: 'Graduated with Honors. Relevant coursework: Data Structures, Algorithms, Software Engineering, Database Systems.',
      isCurrent: false,
    }
  ],
  workExperience: [
    {
      id: 'work-1',
      company: 'TechFlow Solutions',
      position: 'Senior Frontend Engineer',
      location: 'San Francisco, CA (Hybrid)',
      startDate: '2022-06',
      endDate: '',
      description: 'Lead a team of 4 engineers in migrating a legacy dashboard to React & TypeScript, boosting page loading speeds by 40%.\nDesigned and developed a shared Tailwind-based internal UI library, reducing frontend development time by 30% across 3 distinct product lines.\nOptimized Webpack/Vite bundle sizes, achieving a 95+ score on Google Lighthouse.',
      isCurrent: true,
    },
    {
      id: 'work-2',
      company: 'AppForge Studio',
      position: 'Software Engineer (Frontend)',
      location: 'Remote',
      startDate: '2020-07',
      endDate: '2022-05',
      description: 'Built and launched 2 major cross-platform React Native apps, achieving 100k+ downloads on App Store and Google Play.\nCollaborated closely with UX designers to build premium, pixel-perfect glassmorphic user interfaces.\nIntegrated REST APIs, GraphQL, and WebSocket protocols for real-time dashboard notifications.',
      isCurrent: false,
    }
  ],
  internships: [
    {
      id: 'intern-1',
      company: 'Innovate Labs',
      position: 'Frontend Developer Intern',
      location: 'Oakland, CA',
      startDate: '2019-06',
      endDate: '2019-09',
      description: 'Developed responsive marketing websites and landing pages using HTML, CSS, and vanilla JS.\nAssisted backend teams in integrating mock JSON endpoints for component testing.',
      isCurrent: false,
    }
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'GlassUI Design System',
      role: 'Creator & Maintainer',
      url: 'github.com/alexcarter/glassui',
      startDate: '2023-01',
      endDate: '2023-06',
      description: 'An open-source glassmorphism-inspired component library for React and Tailwind CSS. Acquired over 1,200 stars on GitHub and 15k monthly npm downloads.',
    },
    {
      id: 'proj-2',
      name: 'FitPulse Mobile App',
      role: 'Lead Mobile Developer',
      url: 'fitpulse.app',
      startDate: '2021-08',
      endDate: '2021-12',
      description: 'Built a custom health-tracking mobile app using React Native, Expo, and Zustand. Features offline synchronization and dynamic workout charting.',
    }
  ],
  skills: [
    { id: 'skill-1', name: 'React / React Native', level: 'Expert/Lead' },
    { id: 'skill-2', name: 'TypeScript & JavaScript', level: 'Expert' },
    { id: 'skill-3', name: 'Zustand, Redux & Recoil', level: 'Expert' },
    { id: 'skill-4', name: 'HTML5 & CSS3 (Flexbox, Grid)', level: 'Expert' },
    { id: 'skill-5', name: 'Next.js & Server Rendering', level: 'Intermediate' },
    { id: 'skill-6', name: 'CI/CD & Mobile App Deployment', level: 'Intermediate' },
    { id: 'skill-7', name: 'Performance Optimization & Web Vitals', level: 'Expert' }
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
      date: '2023-08',
      url: 'aws.amazon.com/verification',
    },
    {
      id: 'cert-2',
      name: 'Advanced React & GraphQL Certification',
      issuer: 'Frontend Masters',
      date: '2021-11',
      url: '',
    }
  ],
  achievements: [
    {
      id: 'ach-1',
      title: 'First Place Hackathon Winner',
      description: 'Won 1st place out of 80 teams at the SF Bay Area Hackathon for building an AI-powered offline translation app.',
      date: '2023-04',
    },
    {
      id: 'ach-2',
      title: 'Tech Speaker at React Conf',
      description: 'Delivered a lightning talk on "Performance optimization strategies in React Native for Web".',
      date: '2022-10',
    }
  ],
  languages: [
    { id: 'lang-1', name: 'English', proficiency: 'Native' },
    { id: 'lang-2', name: 'Spanish', proficiency: 'Conversational' }
  ],
  interests: [
    { id: 'int-1', name: 'UI/UX Design' },
    { id: 'int-2', name: 'Open Source Contribution' },
    { id: 'int-3', name: 'Hiking & Photography' }
  ],
  references: [
    {
      id: 'ref-1',
      name: 'Sarah Jenkins',
      company: 'TechFlow Solutions',
      position: 'VP of Engineering',
      email: 's.jenkins@techflow.com',
      phone: '+1 (555) 987-6543',
    }
  ],
  sectionOrder: [
    'personalInfo',
    'socialLinks',
    'workExperience',
    'education',
    'projects',
    'skills',
    'internships',
    'certifications',
    'achievements',
    'languages',
    'interests',
    'references'
  ],
});

export const createBlankResume = (id: string, title = 'Untitled Resume'): Resume => ({
  id,
  title,
  templateId: 'modern',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  isFavorite: false,
  personalInfo: {
    name: '',
    email: '',
    phone: '',
    address: '',
    photo: '',
    title: '',
    summary: '',
  },
  socialLinks: {
    linkedin: '',
    github: '',
    portfolio: '',
  },
  education: [],
  workExperience: [],
  internships: [],
  projects: [],
  skills: [],
  certifications: [],
  achievements: [],
  languages: [],
  interests: [],
  references: [],
  sectionOrder: [
    'personalInfo',
    'socialLinks',
    'workExperience',
    'education',
    'projects',
    'skills',
    'internships',
    'certifications',
    'achievements',
    'languages',
    'interests',
    'references'
  ],
});

import { Resume, TemplateId } from '../types/resume';

export interface TemplateInfo {
  id: TemplateId;
  name: string;
  description: string;
  category: string;
  accentColor: string;
}

export const TEMPLATES: TemplateInfo[] = [
  {
    id: 'modern',
    name: 'Modern Clean',
    description: 'A stylish, two-column layout with a sleek sidebar and elegant headings. Perfect for tech and creative professionals.',
    category: 'Popular',
    accentColor: '#6366f1', // Indigo
  },
  {
    id: 'ats',
    name: 'ATS Optimizer',
    description: 'A single-column, highly scannable layout designed specifically to pass automated applicant tracking systems.',
    category: 'Corporate',
    accentColor: '#0f172a', // Slate
  },
  {
    id: 'professional',
    name: 'Professional Georgia',
    description: 'An elegant, classic layout with balanced margins and traditional serif typography. Best for executive or corporate roles.',
    category: 'Corporate',
    accentColor: '#1e3a8a', // Deep Navy
  },
  {
    id: 'creative',
    name: 'Creative Bold',
    description: 'Vibrant, eye-catching design featuring a prominent colored header and modern skill badges. Ideal for designer and marketing roles.',
    category: 'Creative',
    accentColor: '#ec4899', // Pink/Rose
  },
  {
    id: 'minimal',
    name: 'Minimalist Slate',
    description: 'Clean, spacious, and distraction-free design focusing on typography and whitespace. Perfect for minimalists.',
    category: 'Minimal',
    accentColor: '#475569', // Slate Gray
  },
  {
    id: 'executive',
    name: 'Executive Leadership',
    description: 'A premium layout featuring gold accents, bold section dividers, and a strong professional summary focus.',
    category: 'Premium',
    accentColor: '#b45309', // Amber/Gold
  },
  {
    id: 'student',
    name: 'Student Explorer',
    description: 'Highlights education, projects, and activities first. Designed specifically for university students and graduates.',
    category: 'Academic',
    accentColor: '#06b6d4', // Cyan
  },
  {
    id: 'fresher',
    name: 'Fresher Starter',
    description: 'A compact single-page layout that maximizes impact for people with little or no professional work experience.',
    category: 'Academic',
    accentColor: '#10b981', // Emerald
  },
];

// Helper to escape HTML characters to avoid injection/rendering bugs
export const escapeHtml = (str: string | undefined): string => {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/\n/g, '<br/>');
};

// Global CSS helper to ensure PDF print settings and page-break rules
const getGlobalCSS = (fontSizeSetting: 'small' | 'medium' | 'large') => {
  const sizeMap = {
    small: { base: '11px', title: '24px', section: '14px', line: '1.3' },
    medium: { base: '13px', title: '28px', section: '16px', line: '1.4' },
    large: { base: '15px', title: '32px', section: '18px', line: '1.5' },
  };
  const size = sizeMap[fontSizeSetting] || sizeMap.medium;

  return `
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif;
      font-size: ${size.base};
      line-height: ${size.line};
      color: #1e293b;
      background: #ffffff;
      padding: 40px;
    }
    h1, h2, h3, h4 {
      color: #0f172a;
    }
    .section-title {
      font-size: ${size.section};
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-bottom: 2px solid currentColor;
      padding-bottom: 4px;
      margin-bottom: 12px;
      margin-top: 20px;
      page-break-after: avoid;
    }
    .entry-container {
      margin-bottom: 12px;
      page-break-inside: avoid;
    }
    .entry-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-weight: 700;
      margin-bottom: 4px;
    }
    .entry-subheader {
      display: flex;
      justify-content: space-between;
      font-style: italic;
      color: #475569;
      margin-bottom: 4px;
    }
    .entry-description {
      color: #334155;
      white-space: pre-line;
      margin-top: 4px;
    }
    .badge {
      display: inline-block;
      background: #f1f5f9;
      color: #334155;
      padding: 3px 8px;
      border-radius: 4px;
      font-size: 0.85em;
      margin-right: 6px;
      margin-bottom: 6px;
      font-weight: 600;
    }
    @media print {
      body {
        padding: 0;
      }
      .page-break {
        page-break-before: always;
      }
    }
  `;
};

// Renders the HTML templates
export const generateResumeHtml = (resume: Resume, fontSizeSetting: 'small' | 'medium' | 'large' = 'medium'): string => {
  const globalCss = getGlobalCSS(fontSizeSetting);
  const accentColor = TEMPLATES.find(t => t.id === resume.templateId)?.accentColor || '#6366f1';
  
  // Render based on template id
  switch (resume.templateId) {
    case 'ats':
      return renderAtsTemplate(resume, globalCss);
    case 'professional':
      return renderProfessionalTemplate(resume, globalCss, accentColor);
    case 'creative':
      return renderCreativeTemplate(resume, globalCss, accentColor);
    case 'minimal':
      return renderMinimalTemplate(resume, globalCss);
    case 'executive':
      return renderExecutiveTemplate(resume, globalCss, accentColor);
    case 'student':
      return renderStudentTemplate(resume, globalCss, accentColor);
    case 'fresher':
      return renderFresherTemplate(resume, globalCss, accentColor);
    case 'modern':
    default:
      return renderModernTemplate(resume, globalCss, accentColor);
  }
};

// ==========================================
// TEMPLATE 1: MODERN (TWO COLUMN SIDEBAR)
// ==========================================
function renderModernTemplate(resume: Resume, globalCss: string, accent: string): string {
  const { personalInfo, socialLinks } = resume;
  
  const getSidebarSections = () => {
    let html = '';
    
    // Skills
    if (resume.skills.length > 0) {
      html += `
        <div class="sidebar-section">
          <h3>SKILLS</h3>
          <div class="skill-list">
            ${resume.skills.map(s => `
              <div class="skill-item">
                <div class="skill-name">${escapeHtml(s.name)}</div>
                <div class="skill-bar-container"><div class="skill-bar" style="width: ${s.level === 'Expert/Lead' ? '100%' : s.level === 'Expert' ? '85%' : s.level === 'Intermediate' ? '65%' : '45%'}"></div></div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }
    
    // Languages
    if (resume.languages.length > 0) {
      html += `
        <div class="sidebar-section">
          <h3>LANGUAGES</h3>
          ${resume.languages.map(l => `
            <div class="sidebar-item-row">
              <span style="font-weight: 600;">${escapeHtml(l.name)}</span>
              <span style="color: #64748b; font-size: 0.9em;">(${escapeHtml(l.proficiency)})</span>
            </div>
          `).join('')}
        </div>
      `;
    }

    // Certifications
    if (resume.certifications.length > 0) {
      html += `
        <div class="sidebar-section">
          <h3>CERTIFICATIONS</h3>
          ${resume.certifications.map(c => `
            <div class="sidebar-item">
              <div style="font-weight: 600;">${escapeHtml(c.name)}</div>
              <div style="font-size: 0.85em; color: #64748b;">${escapeHtml(c.issuer)} (${escapeHtml(c.date)})</div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // Interests
    if (resume.interests.length > 0) {
      html += `
        <div class="sidebar-section">
          <h3>INTERESTS</h3>
          <div style="display: flex; flex-wrap: wrap; gap: 4px;">
            ${resume.interests.map(i => `<span class="sidebar-badge">${escapeHtml(i.name)}</span>`).join('')}
          </div>
        </div>
      `;
    }

    return html;
  };

  const getMainSections = () => {
    let html = '';
    
    // Render sections in order
    resume.sectionOrder.forEach(section => {
      if (section === 'workExperience' && resume.workExperience.length > 0) {
        html += `
          <div>
            <div class="main-section-title">WORK EXPERIENCE</div>
            ${resume.workExperience.map(w => `
              <div class="entry-container">
                <div class="entry-header">
                  <span>${escapeHtml(w.position)}</span>
                  <span class="date-badge">${escapeHtml(w.startDate)} - ${w.isCurrent ? 'Present' : escapeHtml(w.endDate)}</span>
                </div>
                <div class="entry-subheader">
                  <span>${escapeHtml(w.company)}</span>
                  <span>${escapeHtml(w.location)}</span>
                </div>
                <div class="entry-description">${escapeHtml(w.description)}</div>
              </div>
            `).join('')}
          </div>
        `;
      }
      
      if (section === 'education' && resume.education.length > 0) {
        html += `
          <div>
            <div class="main-section-title">EDUCATION</div>
            ${resume.education.map(e => `
              <div class="entry-container">
                <div class="entry-header">
                  <span>${escapeHtml(e.degree)} in ${escapeHtml(e.fieldOfStudy)}</span>
                  <span class="date-badge">${escapeHtml(e.startDate)} - ${e.isCurrent ? 'Present' : escapeHtml(e.endDate)}</span>
                </div>
                <div class="entry-subheader">
                  <span>${escapeHtml(e.school)}</span>
                </div>
                ${e.description ? `<div class="entry-description">${escapeHtml(e.description)}</div>` : ''}
              </div>
            `).join('')}
          </div>
        `;
      }

      if (section === 'projects' && resume.projects.length > 0) {
        html += `
          <div>
            <div class="main-section-title">PROJECTS</div>
            ${resume.projects.map(p => `
              <div class="entry-container">
                <div class="entry-header">
                  <span>${escapeHtml(p.name)}</span>
                  <span class="date-badge">${escapeHtml(p.startDate)} ${p.endDate ? `- ${escapeHtml(p.endDate)}` : ''}</span>
                </div>
                <div class="entry-subheader">
                  <span>${escapeHtml(p.role)}</span>
                  ${p.url ? `<a href="https://${p.url}" style="color: ${accent}; text-decoration: none;">${escapeHtml(p.url)}</a>` : ''}
                </div>
                <div class="entry-description">${escapeHtml(p.description)}</div>
              </div>
            `).join('')}
          </div>
        `;
      }

      if (section === 'internships' && resume.internships.length > 0) {
        html += `
          <div>
            <div class="main-section-title">INTERNSHIPS</div>
            ${resume.internships.map(i => `
              <div class="entry-container">
                <div class="entry-header">
                  <span>${escapeHtml(i.position)}</span>
                  <span class="date-badge">${escapeHtml(i.startDate)} - ${i.isCurrent ? 'Present' : escapeHtml(i.endDate)}</span>
                </div>
                <div class="entry-subheader">
                  <span>${escapeHtml(i.company)}</span>
                  <span>${escapeHtml(i.location)}</span>
                </div>
                <div class="entry-description">${escapeHtml(i.description)}</div>
              </div>
            `).join('')}
          </div>
        `;
      }

      if (section === 'achievements' && resume.achievements.length > 0) {
        html += `
          <div>
            <div class="main-section-title">ACHIEVEMENTS</div>
            ${resume.achievements.map(a => `
              <div class="entry-container">
                <div class="entry-header">
                  <span>${escapeHtml(a.title)}</span>
                  <span class="date-badge">${escapeHtml(a.date)}</span>
                </div>
                <div class="entry-description">${escapeHtml(a.description)}</div>
              </div>
            `).join('')}
          </div>
        `;
      }

      if (section === 'references' && resume.references.length > 0) {
        html += `
          <div>
            <div class="main-section-title">REFERENCES</div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px;">
              ${resume.references.map(r => `
                <div class="entry-container" style="margin-bottom: 0;">
                  <div style="font-weight: 700;">${escapeHtml(r.name)}</div>
                  <div style="font-size: 0.9em; color: #475569;">${escapeHtml(r.position)}, ${escapeHtml(r.company)}</div>
                  <div style="font-size: 0.85em; margin-top: 2px;">Email: ${escapeHtml(r.email)}</div>
                  ${r.phone ? `<div style="font-size: 0.85em;">Phone: ${escapeHtml(r.phone)}</div>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }
    });

    return html;
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        ${globalCss}
        body {
          padding: 0;
        }
        .modern-container {
          display: flex;
          min-height: 100vh;
        }
        .sidebar {
          width: 32%;
          background-color: #0f172a;
          color: #f8fafc;
          padding: 30px 20px;
        }
        .main-content {
          width: 68%;
          padding: 35px 30px;
          background: #ffffff;
        }
        .header-name {
          font-size: 2.2em;
          font-weight: 800;
          color: #ffffff;
          line-height: 1.1;
          margin-bottom: 6px;
        }
        .header-title {
          font-size: 1.1em;
          color: ${accent};
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          margin-bottom: 24px;
        }
        .sidebar-section {
          margin-bottom: 24px;
          page-break-inside: avoid;
        }
        .sidebar-section h3 {
          font-size: 0.95em;
          color: #94a3b8;
          border-bottom: 1px solid #334155;
          padding-bottom: 4px;
          margin-bottom: 12px;
          letter-spacing: 0.05em;
        }
        .sidebar-item {
          margin-bottom: 10px;
          font-size: 0.9em;
        }
        .sidebar-item-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          font-size: 0.9em;
        }
        .sidebar-badge {
          background: #334155;
          color: #f1f5f9;
          font-size: 0.8em;
          padding: 2px 6px;
          border-radius: 3px;
          font-weight: 600;
        }
        .contact-info {
          font-size: 0.85em;
          color: #cbd5e1;
          line-height: 1.6;
        }
        .contact-info a {
          color: #f8fafc;
          text-decoration: none;
        }
        .main-section-title {
          font-size: 1.1em;
          font-weight: 700;
          color: #0f172a;
          border-bottom: 2px solid ${accent};
          padding-bottom: 3px;
          margin-bottom: 14px;
          margin-top: 24px;
          letter-spacing: 0.05em;
          page-break-after: avoid;
        }
        .main-section-title:first-of-type {
          margin-top: 0;
        }
        .date-badge {
          background-color: #f1f5f9;
          color: #334155;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 0.8em;
          font-weight: 600;
        }
        .skill-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .skill-item {
          font-size: 0.85em;
        }
        .skill-name {
          margin-bottom: 3px;
          font-weight: 600;
        }
        .skill-bar-container {
          height: 5px;
          background: #334155;
          border-radius: 3px;
          overflow: hidden;
        }
        .skill-bar {
          height: 100%;
          background: ${accent};
        }
      </style>
    </head>
    <body>
      <div class="modern-container">
        <!-- SIDEBAR -->
        <div class="sidebar">
          <div class="header-name">${escapeHtml(personalInfo.name)}</div>
          <div class="header-title">${escapeHtml(personalInfo.title)}</div>
          
          <div class="sidebar-section">
            <h3>CONTACT</h3>
            <div class="contact-info">
              ${personalInfo.email ? `<div>✉ ${escapeHtml(personalInfo.email)}</div>` : ''}
              ${personalInfo.phone ? `<div>📞 ${escapeHtml(personalInfo.phone)}</div>` : ''}
              ${personalInfo.address ? `<div>📍 ${escapeHtml(personalInfo.address)}</div>` : ''}
              
              <!-- Social Links -->
              ${socialLinks.linkedin ? `<div style="margin-top: 8px;"><b>in:</b> <a href="https://${socialLinks.linkedin}">${escapeHtml(socialLinks.linkedin)}</a></div>` : ''}
              ${socialLinks.github ? `<div><b>git:</b> <a href="https://${socialLinks.github}">${escapeHtml(socialLinks.github)}</a></div>` : ''}
              ${socialLinks.portfolio ? `<div><b>web:</b> <a href="https://${socialLinks.portfolio}">${escapeHtml(socialLinks.portfolio)}</a></div>` : ''}
            </div>
          </div>
          
          ${getSidebarSections()}
        </div>
        
        <!-- MAIN CONTENT -->
        <div class="main-content">
          ${personalInfo.summary ? `
            <div class="entry-container">
              <div class="main-section-title">PROFESSIONAL SUMMARY</div>
              <div style="color: #334155; line-height: 1.5;">${escapeHtml(personalInfo.summary)}</div>
            </div>
          ` : ''}
          
          ${getMainSections()}
        </div>
      </div>
    </body>
    </html>
  `;
}

// ==========================================
// TEMPLATE 2: ATS-FRIENDLY (SINGLE COLUMN, NO IMAGES, Standard Fonts)
// ==========================================
function renderAtsTemplate(resume: Resume, globalCss: string): string {
  const { personalInfo, socialLinks } = resume;

  const renderSectionHtml = (section: string) => {
    switch (section) {
      case 'workExperience':
        return resume.workExperience.length === 0 ? '' : `
          <div class="section-title">Work Experience</div>
          ${resume.workExperience.map(w => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(w.position)} — ${escapeHtml(w.company)}</span>
                <span>${escapeHtml(w.startDate)} – ${w.isCurrent ? 'Present' : escapeHtml(w.endDate)}</span>
              </div>
              <div class="entry-subheader">
                <span>${escapeHtml(w.location)}</span>
              </div>
              <div class="entry-description">${escapeHtml(w.description)}</div>
            </div>
          `).join('')}
        `;
      case 'education':
        return resume.education.length === 0 ? '' : `
          <div class="section-title">Education</div>
          ${resume.education.map(e => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(e.school)}</span>
                <span>${escapeHtml(e.startDate)} – ${e.isCurrent ? 'Present' : escapeHtml(e.endDate)}</span>
              </div>
              <div class="entry-subheader">
                <span>${escapeHtml(e.degree)} in ${escapeHtml(e.fieldOfStudy)}</span>
              </div>
              ${e.description ? `<div class="entry-description">${escapeHtml(e.description)}</div>` : ''}
            </div>
          `).join('')}
        `;
      case 'projects':
        return resume.projects.length === 0 ? '' : `
          <div class="section-title">Projects</div>
          ${resume.projects.map(p => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(p.name)} (${escapeHtml(p.role)})</span>
                <span>${escapeHtml(p.startDate)} – ${escapeHtml(p.endDate || 'Completed')}</span>
              </div>
              ${p.url ? `<div style="font-size: 0.9em; margin-bottom: 2px;">Link: ${escapeHtml(p.url)}</div>` : ''}
              <div class="entry-description">${escapeHtml(p.description)}</div>
            </div>
          `).join('')}
        `;
      case 'skills':
        return resume.skills.length === 0 ? '' : `
          <div class="section-title">Skills</div>
          <div class="entry-container">
            <p><strong>Skills:</strong> ${resume.skills.map(s => `${escapeHtml(s.name)} (${escapeHtml(s.level)})`).join(', ')}</p>
          </div>
        `;
      case 'internships':
        return resume.internships.length === 0 ? '' : `
          <div class="section-title">Internships</div>
          ${resume.internships.map(i => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(i.position)} — ${escapeHtml(i.company)}</span>
                <span>${escapeHtml(i.startDate)} – ${i.isCurrent ? 'Present' : escapeHtml(i.endDate)}</span>
              </div>
              <div class="entry-subheader">
                <span>${escapeHtml(i.location)}</span>
              </div>
              <div class="entry-description">${escapeHtml(i.description)}</div>
            </div>
          `).join('')}
        `;
      case 'certifications':
        return resume.certifications.length === 0 ? '' : `
          <div class="section-title">Certifications</div>
          ${resume.certifications.map(c => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(c.name)} — ${escapeHtml(c.issuer)}</span>
                <span>${escapeHtml(c.date)}</span>
              </div>
              ${c.url ? `<div style="font-size: 0.95em; color: #475569;">URL: ${escapeHtml(c.url)}</div>` : ''}
            </div>
          `).join('')}
        `;
      case 'achievements':
        return resume.achievements.length === 0 ? '' : `
          <div class="section-title">Achievements</div>
          ${resume.achievements.map(a => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(a.title)}</span>
                <span>${escapeHtml(a.date)}</span>
              </div>
              <div class="entry-description">${escapeHtml(a.description)}</div>
            </div>
          `).join('')}
        `;
      case 'languages':
        return resume.languages.length === 0 ? '' : `
          <div class="section-title">Languages</div>
          <div class="entry-container">
            <p>${resume.languages.map(l => `<strong>${escapeHtml(l.name)}</strong> (${escapeHtml(l.proficiency)})`).join(' | ')}</p>
          </div>
        `;
      case 'references':
        return resume.references.length === 0 ? '' : `
          <div class="section-title">References</div>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
            ${resume.references.map(r => `
              <div class="entry-container">
                <div><strong>${escapeHtml(r.name)}</strong></div>
                <div>${escapeHtml(r.position)}, ${escapeHtml(r.company)}</div>
                <div>Email: ${escapeHtml(r.email)} | Phone: ${escapeHtml(r.phone)}</div>
              </div>
            `).join('')}
          </div>
        `;
      default:
        return '';
    }
  };

  // Compile contact details line
  const contactLines = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.address,
    socialLinks.linkedin,
    socialLinks.github,
    socialLinks.portfolio
  ].filter(Boolean);

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        ${globalCss}
        body {
          font-family: Arial, Helvetica, sans-serif;
          line-height: 1.3;
          color: #000000;
          padding: 30px;
        }
        .header {
          text-align: center;
          margin-bottom: 15px;
        }
        .name {
          font-size: 20px;
          font-weight: bold;
          text-transform: uppercase;
          margin-bottom: 4px;
        }
        .title {
          font-size: 14px;
          font-weight: bold;
          color: #333;
          margin-bottom: 6px;
        }
        .contact {
          font-size: 11px;
          color: #444;
          margin-bottom: 10px;
        }
        .section-title {
          font-size: 12px;
          font-weight: bold;
          text-transform: uppercase;
          border-bottom: 1.5px solid #000000;
          padding-bottom: 2px;
          margin-top: 15px;
          margin-bottom: 8px;
        }
        .entry-header {
          font-size: 11.5px;
          font-weight: bold;
        }
        .entry-subheader {
          font-size: 11px;
          font-style: italic;
          color: #333;
        }
        .entry-description {
          font-size: 11px;
          color: #000000;
          margin-top: 2px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="name">${escapeHtml(personalInfo.name)}</div>
        <div class="title">${escapeHtml(personalInfo.title)}</div>
        <div class="contact">
          ${escapeHtml(contactLines.join('  |  '))}
        </div>
      </div>

      ${personalInfo.summary ? `
        <div class="entry-container">
          <div class="section-title">Professional Summary</div>
          <div class="entry-description">${escapeHtml(personalInfo.summary)}</div>
        </div>
      ` : ''}

      ${resume.sectionOrder.map(s => renderSectionHtml(s)).join('')}
    </body>
    </html>
  `;
}

// ==========================================
// TEMPLATE 3: PROFESSIONAL (TRADITIONAL SERIF)
// ==========================================
function renderProfessionalTemplate(resume: Resume, globalCss: string, accent: string): string {
  const { personalInfo, socialLinks } = resume;

  const renderSectionHtml = (section: string) => {
    switch (section) {
      case 'workExperience':
        return resume.workExperience.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent};">Experience</div>
          ${resume.workExperience.map(w => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(w.position)}</span>
                <span style="font-weight: normal; font-size: 0.9em; color: #475569;">${escapeHtml(w.startDate)} – ${w.isCurrent ? 'Present' : escapeHtml(w.endDate)}</span>
              </div>
              <div class="entry-subheader">
                <span style="font-weight: 600;">${escapeHtml(w.company)}</span>
                <span>${escapeHtml(w.location)}</span>
              </div>
              <div class="entry-description" style="font-family: Georgia, serif; line-height: 1.4;">${escapeHtml(w.description)}</div>
            </div>
          `).join('')}
        `;
      case 'education':
        return resume.education.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent};">Education</div>
          ${resume.education.map(e => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(e.school)}</span>
                <span style="font-weight: normal; font-size: 0.9em; color: #475569;">${escapeHtml(e.startDate)} – ${e.isCurrent ? 'Present' : escapeHtml(e.endDate)}</span>
              </div>
              <div class="entry-subheader">
                <span>${escapeHtml(e.degree)} in ${escapeHtml(e.fieldOfStudy)}</span>
              </div>
              ${e.description ? `<div class="entry-description" style="font-family: Georgia, serif;">${escapeHtml(e.description)}</div>` : ''}
            </div>
          `).join('')}
        `;
      case 'projects':
        return resume.projects.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent};">Projects</div>
          ${resume.projects.map(p => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(p.name)}</span>
                <span style="font-weight: normal; font-size: 0.9em; color: #475569;">${escapeHtml(p.startDate)} – ${escapeHtml(p.endDate || 'Completed')}</span>
              </div>
              <div class="entry-subheader">
                <span>${escapeHtml(p.role)}</span>
                ${p.url ? `<a href="https://${p.url}" style="color: ${accent}; text-decoration: none;">${escapeHtml(p.url)}</a>` : ''}
              </div>
              <div class="entry-description" style="font-family: Georgia, serif;">${escapeHtml(p.description)}</div>
            </div>
          `).join('')}
        `;
      case 'skills':
        return resume.skills.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent};">Expertise & Skills</div>
          <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px;">
            ${resume.skills.map(s => `
              <span class="badge" style="background: #f8fafc; border: 1px solid #cbd5e1;">${escapeHtml(s.name)} <span style="font-weight: normal; color: #64748b;">(${escapeHtml(s.level)})</span></span>
            `).join('')}
          </div>
        `;
      case 'internships':
        return resume.internships.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent};">Internships</div>
          ${resume.internships.map(i => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(i.position)}</span>
                <span style="font-weight: normal; font-size: 0.9em; color: #475569;">${escapeHtml(i.startDate)} – ${i.isCurrent ? 'Present' : escapeHtml(i.endDate)}</span>
              </div>
              <div class="entry-subheader">
                <span style="font-weight: 600;">${escapeHtml(i.company)}</span>
                <span>${escapeHtml(i.location)}</span>
              </div>
              <div class="entry-description" style="font-family: Georgia, serif;">${escapeHtml(i.description)}</div>
            </div>
          `).join('')}
        `;
      case 'certifications':
        return resume.certifications.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent};">Certifications</div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 8px; margin-bottom: 10px;">
            ${resume.certifications.map(c => `
              <div class="entry-container" style="margin-bottom: 4px;">
                <div style="font-weight: 700;">${escapeHtml(c.name)}</div>
                <div style="font-size: 0.9em; color: #475569;">${escapeHtml(c.issuer)} — ${escapeHtml(c.date)}</div>
              </div>
            `).join('')}
          </div>
        `;
      case 'languages':
        return resume.languages.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent};">Languages</div>
          <p style="font-family: Georgia, serif; margin-bottom: 12px;">
            ${resume.languages.map(l => `<strong>${escapeHtml(l.name)}</strong> (${escapeHtml(l.proficiency)})`).join(', ')}
          </p>
        `;
      case 'references':
        return resume.references.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent};">References</div>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px;">
            ${resume.references.map(r => `
              <div class="entry-container">
                <div style="font-weight: bold;">${escapeHtml(r.name)}</div>
                <div style="color: #475569; font-size: 0.9em;">${escapeHtml(r.position)}, ${escapeHtml(r.company)}</div>
                <div style="font-size: 0.85em; margin-top: 2px;">Email: ${escapeHtml(r.email)} | Phone: ${escapeHtml(r.phone)}</div>
              </div>
            `).join('')}
          </div>
        `;
      default:
        return '';
    }
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        ${globalCss}
        body {
          font-family: 'Georgia', Times, serif;
          padding: 45px;
          line-height: 1.5;
        }
        h1, h2, h3, h4, .section-title {
          font-family: 'Georgia', Times, serif;
        }
        .header-container {
          border-bottom: 3px double #94a3b8;
          padding-bottom: 15px;
          margin-bottom: 20px;
          text-align: center;
        }
        .name {
          font-size: 26px;
          font-weight: bold;
          letter-spacing: 1px;
          color: ${accent};
        }
        .title {
          font-size: 14px;
          font-style: italic;
          color: #475569;
          margin-top: 4px;
          text-transform: uppercase;
        }
        .contact-links {
          margin-top: 8px;
          font-family: Arial, sans-serif;
          font-size: 11px;
          color: #64748b;
        }
        .contact-links a {
          color: #475569;
          text-decoration: none;
        }
        .section-title {
          text-align: left;
          font-style: italic;
          font-size: 14px;
          margin-top: 25px;
          margin-bottom: 12px;
        }
      </style>
    </head>
    <body>
      <div class="header-container">
        <div class="name">${escapeHtml(personalInfo.name)}</div>
        <div class="title">${escapeHtml(personalInfo.title)}</div>
        <div class="contact-links">
          ${personalInfo.email ? `<span>Email: ${escapeHtml(personalInfo.email)}</span>` : ''}
          ${personalInfo.phone ? `<span> | Phone: ${escapeHtml(personalInfo.phone)}</span>` : ''}
          ${personalInfo.address ? `<span> | Address: ${escapeHtml(personalInfo.address)}</span>` : ''}
          
          <div style="margin-top: 5px;">
            ${socialLinks.linkedin ? `<span>LinkedIn: <a href="https://${socialLinks.linkedin}">${escapeHtml(socialLinks.linkedin)}</a></span>` : ''}
            ${socialLinks.github ? `<span> | GitHub: <a href="https://${socialLinks.github}">${escapeHtml(socialLinks.github)}</a></span>` : ''}
            ${socialLinks.portfolio ? `<span> | Website: <a href="https://${socialLinks.portfolio}">${escapeHtml(socialLinks.portfolio)}</a></span>` : ''}
          </div>
        </div>
      </div>

      ${personalInfo.summary ? `
        <div class="entry-container" style="text-align: justify; font-style: italic; color: #334155; line-height: 1.5; margin-bottom: 20px;">
          ${escapeHtml(personalInfo.summary)}
        </div>
      ` : ''}

      ${resume.sectionOrder.map(s => renderSectionHtml(s)).join('')}
    </body>
    </html>
  `;
}

// ==========================================
// TEMPLATE 4: CREATIVE (BOLD COLORED HEADER)
// ==========================================
function renderCreativeTemplate(resume: Resume, globalCss: string, accent: string): string {
  const { personalInfo, socialLinks } = resume;
  
  const getSidebarHtml = () => {
    let html = '';
    
    // Skills
    if (resume.skills.length > 0) {
      html += `
        <div class="section-title-creative">SKILLS</div>
        <div style="margin-bottom: 20px;">
          ${resume.skills.map(s => `
            <div class="creative-badge" style="background-color: ${accent}18; color: ${accent}; border: 1px solid ${accent}40;">
              ${escapeHtml(s.name)}
            </div>
          `).join('')}
        </div>
      `;
    }

    // Languages
    if (resume.languages.length > 0) {
      html += `
        <div class="section-title-creative">LANGUAGES</div>
        <div style="margin-bottom: 20px;">
          ${resume.languages.map(l => `
            <div style="margin-bottom: 6px;">
              <span style="font-weight: 700;">${escapeHtml(l.name)}</span>
              <span style="font-size: 0.85em; color: #64748b;"> - ${escapeHtml(l.proficiency)}</span>
            </div>
          `).join('')}
        </div>
      `;
    }

    // Certifications
    if (resume.certifications.length > 0) {
      html += `
        <div class="section-title-creative">CERTIFICATIONS</div>
        <div style="margin-bottom: 20px;">
          ${resume.certifications.map(c => `
            <div style="margin-bottom: 8px;">
              <div style="font-weight: 700; font-size: 0.95em;">${escapeHtml(c.name)}</div>
              <div style="font-size: 0.8em; color: #64748b;">${escapeHtml(c.issuer)} (${escapeHtml(c.date)})</div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // Interests
    if (resume.interests.length > 0) {
      html += `
        <div class="section-title-creative">INTERESTS</div>
        <div style="display: flex; flex-wrap: wrap; gap: 6px;">
          ${resume.interests.map(i => `
            <span style="background-color: #f1f5f9; padding: 3px 8px; border-radius: 20px; font-size: 0.8em; font-weight: 600;">
              ${escapeHtml(i.name)}
            </span>
          `).join('')}
        </div>
      `;
    }

    return html;
  };

  const getMainHtml = () => {
    let html = '';
    
    resume.sectionOrder.forEach(sec => {
      if (sec === 'workExperience' && resume.workExperience.length > 0) {
        html += `
          <div>
            <div class="section-title-creative">EXPERIENCE</div>
            ${resume.workExperience.map(w => `
              <div class="creative-entry">
                <div class="creative-dot" style="background-color: ${accent};"></div>
                <div class="entry-header">
                  <span style="color: #0f172a;">${escapeHtml(w.position)}</span>
                  <span style="font-weight: normal; font-size: 0.85em; color: ${accent};">${escapeHtml(w.startDate)} – ${w.isCurrent ? 'Present' : escapeHtml(w.endDate)}</span>
                </div>
                <div class="entry-subheader" style="margin-bottom: 6px;">
                  <strong style="color: #475569;">${escapeHtml(w.company)}</strong>
                  <span style="color: #64748b;">${escapeHtml(w.location)}</span>
                </div>
                <div class="entry-description">${escapeHtml(w.description)}</div>
              </div>
            `).join('')}
          </div>
        `;
      }

      if (sec === 'education' && resume.education.length > 0) {
        html += `
          <div>
            <div class="section-title-creative">EDUCATION</div>
            ${resume.education.map(e => `
              <div class="creative-entry">
                <div class="creative-dot" style="background-color: ${accent};"></div>
                <div class="entry-header">
                  <span style="color: #0f172a;">${escapeHtml(e.degree)} in ${escapeHtml(e.fieldOfStudy)}</span>
                  <span style="font-weight: normal; font-size: 0.85em; color: ${accent};">${escapeHtml(e.startDate)} – ${e.isCurrent ? 'Present' : escapeHtml(e.endDate)}</span>
                </div>
                <div class="entry-subheader">
                  <strong style="color: #475569;">${escapeHtml(e.school)}</strong>
                </div>
                ${e.description ? `<div class="entry-description">${escapeHtml(e.description)}</div>` : ''}
              </div>
            `).join('')}
          </div>
        `;
      }

      if (sec === 'projects' && resume.projects.length > 0) {
        html += `
          <div>
            <div class="section-title-creative">PROJECTS</div>
            ${resume.projects.map(p => `
              <div class="creative-entry">
                <div class="creative-dot" style="background-color: ${accent};"></div>
                <div class="entry-header">
                  <span style="color: #0f172a;">${escapeHtml(p.name)}</span>
                  <span style="font-weight: normal; font-size: 0.85em; color: ${accent};">${escapeHtml(p.startDate)} ${p.endDate ? `- ${escapeHtml(p.endDate)}` : ''}</span>
                </div>
                <div class="entry-subheader" style="margin-bottom: 6px;">
                  <span style="font-weight: 600;">${escapeHtml(p.role)}</span>
                  ${p.url ? `<a href="https://${p.url}" style="color: ${accent}; text-decoration: none;">${escapeHtml(p.url)}</a>` : ''}
                </div>
                <div class="entry-description">${escapeHtml(p.description)}</div>
              </div>
            `).join('')}
          </div>
        `;
      }

      if (sec === 'internships' && resume.internships.length > 0) {
        html += `
          <div>
            <div class="section-title-creative">INTERNSHIPS</div>
            ${resume.internships.map(i => `
              <div class="creative-entry">
                <div class="creative-dot" style="background-color: ${accent};"></div>
                <div class="entry-header">
                  <span style="color: #0f172a;">${escapeHtml(i.position)}</span>
                  <span style="font-weight: normal; font-size: 0.85em; color: ${accent};">${escapeHtml(i.startDate)} – ${i.isCurrent ? 'Present' : escapeHtml(i.endDate)}</span>
                </div>
                <div class="entry-subheader" style="margin-bottom: 6px;">
                  <strong style="color: #475569;">${escapeHtml(i.company)}</strong>
                  <span style="color: #64748b;">${escapeHtml(i.location)}</span>
                </div>
                <div class="entry-description">${escapeHtml(i.description)}</div>
              </div>
            `).join('')}
          </div>
        `;
      }

      if (sec === 'references' && resume.references.length > 0) {
        html += `
          <div>
            <div class="section-title-creative">REFERENCES</div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
              ${resume.references.map(r => `
                <div class="entry-container">
                  <div style="font-weight: 700; color: #0f172a;">${escapeHtml(r.name)}</div>
                  <div style="font-size: 0.9em; color: #475569;">${escapeHtml(r.position)}, ${escapeHtml(r.company)}</div>
                  <div style="font-size: 0.85em; margin-top: 2px;">Email: ${escapeHtml(r.email)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }
    });

    return html;
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        ${globalCss}
        body {
          padding: 0;
        }
        .header-banner {
          background-color: ${accent};
          color: #ffffff;
          padding: 35px 40px;
        }
        .header-banner h1 {
          color: #ffffff;
          font-size: 2.2em;
          font-weight: 800;
          margin-bottom: 5px;
        }
        .header-banner .subtitle {
          font-size: 1.1em;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.9);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 15px;
        }
        .header-contacts {
          display: flex;
          flex-wrap: wrap;
          gap: 15px;
          font-size: 0.85em;
          color: rgba(255, 255, 255, 0.85);
        }
        .header-contacts a {
          color: #ffffff;
          text-decoration: none;
        }
        .creative-layout {
          display: flex;
          padding: 30px 40px;
        }
        .creative-main {
          width: 65%;
          padding-right: 30px;
        }
        .creative-sidebar {
          width: 35%;
          border-left: 2px solid #e2e8f0;
          padding-left: 25px;
        }
        .section-title-creative {
          font-size: 1.05em;
          font-weight: 800;
          color: ${accent};
          letter-spacing: 0.08em;
          margin-bottom: 15px;
          margin-top: 20px;
          text-transform: uppercase;
          page-break-after: avoid;
        }
        .creative-entry {
          position: relative;
          padding-left: 18px;
          border-left: 1.5px solid #cbd5e1;
          margin-bottom: 18px;
          page-break-inside: avoid;
        }
        .creative-dot {
          position: absolute;
          left: -4.5px;
          top: 6px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }
        .creative-badge {
          display: inline-block;
          font-size: 0.8em;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 20px;
          margin-right: 6px;
          margin-bottom: 6px;
        }
      </style>
    </head>
    <body>
      <div class="header-banner">
        <h1>${escapeHtml(personalInfo.name)}</h1>
        <div class="subtitle">${escapeHtml(personalInfo.title)}</div>
        <div class="header-contacts">
          ${personalInfo.email ? `<div>✉ ${escapeHtml(personalInfo.email)}</div>` : ''}
          ${personalInfo.phone ? `<div>📞 ${escapeHtml(personalInfo.phone)}</div>` : ''}
          ${personalInfo.address ? `<div>📍 ${escapeHtml(personalInfo.address)}</div>` : ''}
          ${socialLinks.linkedin ? `<div><b>in:</b> ${escapeHtml(socialLinks.linkedin)}</div>` : ''}
          ${socialLinks.github ? `<div><b>git:</b> ${escapeHtml(socialLinks.github)}</div>` : ''}
        </div>
      </div>

      <div class="creative-layout">
        <!-- MAIN COL -->
        <div class="creative-main">
          ${personalInfo.summary ? `
            <div>
              <div class="section-title-creative" style="margin-top: 0;">SUMMARY</div>
              <p style="color: #334155; line-height: 1.5; margin-bottom: 15px;">${escapeHtml(personalInfo.summary)}</p>
            </div>
          ` : ''}

          ${getMainHtml()}
        </div>

        <!-- SIDEBAR COL -->
        <div class="creative-sidebar">
          ${getSidebarHtml()}
        </div>
      </div>
    </body>
    </html>
  `;
}

// ==========================================
// TEMPLATE 5: MINIMAL (CLEAN AND WHITE-SPACE FIRST)
// ==========================================
function renderMinimalTemplate(resume: Resume, globalCss: string): string {
  const { personalInfo, socialLinks } = resume;

  const renderSectionHtml = (section: string) => {
    switch (section) {
      case 'workExperience':
        return resume.workExperience.length === 0 ? '' : `
          <div class="section-title-minimal">Work Experience</div>
          ${resume.workExperience.map(w => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(w.position)}</span>
                <span class="date">${escapeHtml(w.startDate)} – ${w.isCurrent ? 'Present' : escapeHtml(w.endDate)}</span>
              </div>
              <div class="entry-subheader">
                <span style="color: #0f172a; font-weight: 500;">${escapeHtml(w.company)}</span>
                <span>${escapeHtml(w.location)}</span>
              </div>
              <div class="entry-description">${escapeHtml(w.description)}</div>
            </div>
          `).join('')}
        `;
      case 'education':
        return resume.education.length === 0 ? '' : `
          <div class="section-title-minimal">Education</div>
          ${resume.education.map(e => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(e.degree)} in ${escapeHtml(e.fieldOfStudy)}</span>
                <span class="date">${escapeHtml(e.startDate)} – ${e.isCurrent ? 'Present' : escapeHtml(e.endDate)}</span>
              </div>
              <div class="entry-subheader">
                <span>${escapeHtml(e.school)}</span>
              </div>
              ${e.description ? `<div class="entry-description">${escapeHtml(e.description)}</div>` : ''}
            </div>
          `).join('')}
        `;
      case 'projects':
        return resume.projects.length === 0 ? '' : `
          <div class="section-title-minimal">Projects</div>
          ${resume.projects.map(p => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(p.name)}</span>
                <span class="date">${escapeHtml(p.startDate)}</span>
              </div>
              <div class="entry-subheader">
                <span>${escapeHtml(p.role)}</span>
                ${p.url ? `<span style="font-size: 0.9em; color: #475569;">${escapeHtml(p.url)}</span>` : ''}
              </div>
              <div class="entry-description">${escapeHtml(p.description)}</div>
            </div>
          `).join('')}
        `;
      case 'skills':
        return resume.skills.length === 0 ? '' : `
          <div class="section-title-minimal">Skills</div>
          <div style="margin-bottom: 12px;">
            ${resume.skills.map(s => `<span class="minimal-badge">${escapeHtml(s.name)}</span>`).join('')}
          </div>
        `;
      case 'languages':
        return resume.languages.length === 0 ? '' : `
          <div class="section-title-minimal">Languages</div>
          <p style="color: #334155;">
            ${resume.languages.map(l => `${escapeHtml(l.name)} (${escapeHtml(l.proficiency)})`).join('  ·  ')}
          </p>
        `;
      case 'references':
        return resume.references.length === 0 ? '' : `
          <div class="section-title-minimal">References</div>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${resume.references.map(r => `
              <div>
                <strong>${escapeHtml(r.name)}</strong> - ${escapeHtml(r.position)}, ${escapeHtml(r.company)}
                <span style="color: #64748b; font-size: 0.95em;"> (Email: ${escapeHtml(r.email)})</span>
              </div>
            `).join('')}
          </div>
        `;
      default:
        return '';
    }
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        ${globalCss}
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          padding: 50px;
          line-height: 1.45;
          color: #334155;
        }
        .header {
          margin-bottom: 24px;
        }
        .name {
          font-size: 24px;
          font-weight: 700;
          color: #0f172a;
          letter-spacing: -0.02em;
        }
        .title {
          font-size: 13px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-top: 4px;
        }
        .contact {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          font-size: 11px;
          color: #64748b;
          margin-top: 10px;
        }
        .section-title-minimal {
          font-size: 11px;
          font-weight: bold;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #0f172a;
          margin-top: 24px;
          margin-bottom: 12px;
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 4px;
          page-break-after: avoid;
        }
        .entry-header {
          font-size: 13px;
          font-weight: 600;
          color: #0f172a;
        }
        .entry-subheader {
          font-size: 12px;
          color: #64748b;
        }
        .entry-description {
          font-size: 12.5px;
          color: #475569;
          margin-top: 4px;
        }
        .date {
          font-weight: normal;
          color: #64748b;
          font-size: 11.5px;
        }
        .minimal-badge {
          display: inline-block;
          border: 1px solid #cbd5e1;
          color: #475569;
          padding: 2px 7px;
          font-size: 11px;
          border-radius: 3px;
          margin-right: 5px;
          margin-bottom: 5px;
          font-weight: 500;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="name">${escapeHtml(personalInfo.name)}</div>
        <div class="title">${escapeHtml(personalInfo.title)}</div>
        <div class="contact">
          ${personalInfo.email ? `<span>${escapeHtml(personalInfo.email)}</span>` : ''}
          ${personalInfo.phone ? `<span>·  ${escapeHtml(personalInfo.phone)}</span>` : ''}
          ${personalInfo.address ? `<span>·  ${escapeHtml(personalInfo.address)}</span>` : ''}
          ${socialLinks.linkedin ? `<span>·  ${escapeHtml(socialLinks.linkedin)}</span>` : ''}
          ${socialLinks.github ? `<span>·  ${escapeHtml(socialLinks.github)}</span>` : ''}
        </div>
      </div>

      ${personalInfo.summary ? `
        <div style="font-size: 12.5px; color: #475569; margin-bottom: 15px; text-align: justify;">
          ${escapeHtml(personalInfo.summary)}
        </div>
      ` : ''}

      ${resume.sectionOrder.map(s => renderSectionHtml(s)).join('')}
    </body>
    </html>
  `;
}

// ==========================================
// TEMPLATE 6: EXECUTIVE (PREMIUM SERIF, NAVY/GOLD ACCENTS)
// ==========================================
function renderExecutiveTemplate(resume: Resume, globalCss: string, accent: string): string {
  const { personalInfo, socialLinks } = resume;
  
  const getSidebarHtml = () => {
    let html = '';
    
    // Skills
    if (resume.skills.length > 0) {
      html += `
        <div class="exec-title">KEY COMPETENCIES</div>
        <div style="margin-bottom: 16px;">
          ${resume.skills.map(s => `
            <div style="margin-bottom: 5px; font-size: 0.9em;">
              <span style="font-weight: bold; color: #1e3a8a;">•</span> ${escapeHtml(s.name)}
            </div>
          `).join('')}
        </div>
      `;
    }

    // Languages
    if (resume.languages.length > 0) {
      html += `
        <div class="exec-title">LANGUAGES</div>
        <div style="margin-bottom: 16px;">
          ${resume.languages.map(l => `
            <div style="font-size: 0.9em; margin-bottom: 4px;">
              <strong>${escapeHtml(l.name)}</strong> (${escapeHtml(l.proficiency)})
            </div>
          `).join('')}
        </div>
      `;
    }

    // Certifications
    if (resume.certifications.length > 0) {
      html += `
        <div class="exec-title">BOARD & CERTIFICATIONS</div>
        <div style="margin-bottom: 16px;">
          ${resume.certifications.map(c => `
            <div style="font-size: 0.85em; margin-bottom: 6px;">
              <strong>${escapeHtml(c.name)}</strong><br/>
              <span style="color: #64748b;">${escapeHtml(c.issuer)} (${escapeHtml(c.date)})</span>
            </div>
          `).join('')}
        </div>
      `;
    }

    return html;
  };

  const getMainHtml = () => {
    let html = '';

    resume.sectionOrder.forEach(sec => {
      if (sec === 'workExperience' && resume.workExperience.length > 0) {
        html += `
          <div>
            <div class="exec-title">PROFESSIONAL EXPERIENCE</div>
            ${resume.workExperience.map(w => `
              <div class="entry-container">
                <div class="entry-header">
                  <span style="color: #1e293b; font-family: Georgia, serif;">${escapeHtml(w.position)}</span>
                  <span style="font-weight: normal; font-size: 0.85em; color: ${accent};">${escapeHtml(w.startDate)} – ${w.isCurrent ? 'Present' : escapeHtml(w.endDate)}</span>
                </div>
                <div class="entry-subheader" style="margin-bottom: 4px;">
                  <strong style="color: #1e3a8a; font-family: Georgia, serif;">${escapeHtml(w.company)}</strong>
                  <span style="color: #64748b;">${escapeHtml(w.location)}</span>
                </div>
                <div class="entry-description">${escapeHtml(w.description)}</div>
              </div>
            `).join('')}
          </div>
        `;
      }

      if (sec === 'education' && resume.education.length > 0) {
        html += `
          <div>
            <div class="exec-title">EDUCATION</div>
            ${resume.education.map(e => `
              <div class="entry-container">
                <div class="entry-header">
                  <span style="font-family: Georgia, serif;">${escapeHtml(e.degree)} in ${escapeHtml(e.fieldOfStudy)}</span>
                  <span style="font-weight: normal; font-size: 0.85em; color: ${accent};">${escapeHtml(e.startDate)} – ${e.isCurrent ? 'Present' : escapeHtml(e.endDate)}</span>
                </div>
                <div class="entry-subheader">
                  <strong style="color: #1e3a8a;">${escapeHtml(e.school)}</strong>
                </div>
                ${e.description ? `<div class="entry-description">${escapeHtml(e.description)}</div>` : ''}
              </div>
            `).join('')}
          </div>
        `;
      }

      if (sec === 'projects' && resume.projects.length > 0) {
        html += `
          <div>
            <div class="exec-title">KEY INITIATIVES & PROJECTS</div>
            ${resume.projects.map(p => `
              <div class="entry-container">
                <div class="entry-header">
                  <span style="font-family: Georgia, serif;">${escapeHtml(p.name)}</span>
                  <span style="font-weight: normal; font-size: 0.85em; color: ${accent};">${escapeHtml(p.startDate)}</span>
                </div>
                <div class="entry-subheader">
                  <span>${escapeHtml(p.role)}</span>
                </div>
                <div class="entry-description">${escapeHtml(p.description)}</div>
              </div>
            `).join('')}
          </div>
        `;
      }
    });

    return html;
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        ${globalCss}
        body {
          font-family: Georgia, Times, "Times New Roman", serif;
          padding: 0;
          color: #1e293b;
        }
        .exec-header {
          border-bottom: 4px solid #1e3a8a;
          background: #0f172a;
          color: #ffffff;
          padding: 35px;
          text-align: center;
        }
        .exec-header h1 {
          color: #ffffff;
          font-family: Georgia, serif;
          font-size: 2.2em;
          margin-bottom: 4px;
          letter-spacing: 0.05em;
        }
        .exec-header .title {
          color: ${accent}; /* Gold color */
          font-size: 1.05em;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          font-weight: bold;
          margin-bottom: 12px;
        }
        .exec-contacts {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 15px;
          font-family: Arial, sans-serif;
          font-size: 11px;
          color: #cbd5e1;
        }
        .exec-layout {
          display: flex;
          padding: 30px;
        }
        .exec-main {
          width: 68%;
          padding-right: 25px;
        }
        .exec-sidebar {
          width: 32%;
          border-left: 1px solid #d1d5db;
          padding-left: 20px;
        }
        .exec-title {
          font-family: Georgia, serif;
          font-size: 1em;
          font-weight: bold;
          color: #1e3a8a;
          border-bottom: 1.5px solid ${accent};
          padding-bottom: 2px;
          margin-bottom: 12px;
          margin-top: 18px;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          page-break-after: avoid;
        }
        .entry-header {
          font-size: 12.5px;
          font-weight: bold;
        }
        .entry-subheader {
          font-size: 11.5px;
        }
        .entry-description {
          font-family: Arial, sans-serif;
          font-size: 11.5px;
          color: #334155;
        }
      </style>
    </head>
    <body>
      <div class="exec-header">
        <h1>${escapeHtml(personalInfo.name)}</h1>
        <div class="title">${escapeHtml(personalInfo.title)}</div>
        <div class="exec-contacts">
          ${personalInfo.email ? `<span>✉ ${escapeHtml(personalInfo.email)}</span>` : ''}
          ${personalInfo.phone ? `<span>📞 ${escapeHtml(personalInfo.phone)}</span>` : ''}
          ${personalInfo.address ? `<span>📍 ${escapeHtml(personalInfo.address)}</span>` : ''}
          ${socialLinks.linkedin ? `<span>LinkedIn: ${escapeHtml(socialLinks.linkedin)}</span>` : ''}
        </div>
      </div>

      <div class="exec-layout">
        <!-- MAIN COL -->
        <div class="exec-main">
          ${personalInfo.summary ? `
            <div>
              <div class="exec-title" style="margin-top: 0;">EXECUTIVE SUMMARY</div>
              <p style="font-family: Georgia, serif; line-height: 1.5; text-align: justify; font-size: 12px;">${escapeHtml(personalInfo.summary)}</p>
            </div>
          ` : ''}

          ${getMainHtml()}
        </div>

        <!-- SIDEBAR COL -->
        <div class="exec-sidebar">
          ${getSidebarHtml()}
        </div>
      </div>
    </body>
    </html>
  `;
}

// ==========================================
// TEMPLATE 7: STUDENT (EDUCATION & PROJECTS FIRST)
// ==========================================
function renderStudentTemplate(resume: Resume, globalCss: string, accent: string): string {
  const { personalInfo, socialLinks } = resume;

  const renderSectionHtml = (section: string) => {
    switch (section) {
      case 'education':
        return resume.education.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent};">Education</div>
          ${resume.education.map(e => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(e.school)}</span>
                <span>${escapeHtml(e.startDate)} – ${e.isCurrent ? 'Present' : escapeHtml(e.endDate)}</span>
              </div>
              <div class="entry-subheader">
                <span>${escapeHtml(e.degree)} in ${escapeHtml(e.fieldOfStudy)}</span>
              </div>
              ${e.description ? `<div class="entry-description">${escapeHtml(e.description)}</div>` : ''}
            </div>
          `).join('')}
        `;
      case 'projects':
        return resume.projects.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent};">Academic & Personal Projects</div>
          ${resume.projects.map(p => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(p.name)}</span>
                <span>${escapeHtml(p.startDate)} – ${escapeHtml(p.endDate || 'Completed')}</span>
              </div>
              <div class="entry-subheader">
                <span>Role: ${escapeHtml(p.role)}</span>
                ${p.url ? `<a href="https://${p.url}" style="color: ${accent}; text-decoration: none;">${escapeHtml(p.url)}</a>` : ''}
              </div>
              <div class="entry-description">${escapeHtml(p.description)}</div>
            </div>
          `).join('')}
        `;
      case 'workExperience':
        return resume.workExperience.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent};">Work Experience</div>
          ${resume.workExperience.map(w => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(w.position)}</span>
                <span>${escapeHtml(w.startDate)} – ${w.isCurrent ? 'Present' : escapeHtml(w.endDate)}</span>
              </div>
              <div class="entry-subheader">
                <span>${escapeHtml(w.company)} (${escapeHtml(w.location)})</span>
              </div>
              <div class="entry-description">${escapeHtml(w.description)}</div>
            </div>
          `).join('')}
        `;
      case 'skills':
        return resume.skills.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent};">Skills</div>
          <div style="margin-bottom: 12px;">
            ${resume.skills.map(s => `
              <span class="badge" style="background-color: #f1f5f9;">${escapeHtml(s.name)} <span style="font-weight: normal; color: #64748b;">(${escapeHtml(s.level)})</span></span>
            `).join('')}
          </div>
        `;
      case 'internships':
        return resume.internships.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent};">Internships</div>
          ${resume.internships.map(i => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(i.position)}</span>
                <span>${escapeHtml(i.startDate)} – ${i.isCurrent ? 'Present' : escapeHtml(i.endDate)}</span>
              </div>
              <div class="entry-subheader">
                <span>${escapeHtml(i.company)} — ${escapeHtml(i.location)}</span>
              </div>
              <div class="entry-description">${escapeHtml(i.description)}</div>
            </div>
          `).join('')}
        `;
      case 'certifications':
        return resume.certifications.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent};">Certifications</div>
          ${resume.certifications.map(c => `
            <div class="entry-container">
              <div class="entry-header">
                <span>${escapeHtml(c.name)}</span>
                <span>${escapeHtml(c.date)}</span>
              </div>
              <div class="entry-subheader">
                <span>${escapeHtml(c.issuer)}</span>
              </div>
            </div>
          `).join('')}
        `;
      case 'languages':
        return resume.languages.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent};">Languages</div>
          <p>${resume.languages.map(l => `${escapeHtml(l.name)} (${escapeHtml(l.proficiency)})`).join(', ')}</p>
        `;
      default:
        return '';
    }
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        ${globalCss}
        .header {
          text-align: left;
          padding-bottom: 12px;
          border-bottom: 2px solid ${accent};
          margin-bottom: 18px;
        }
        .name {
          font-size: 24px;
          font-weight: 800;
          color: #0f172a;
        }
        .title {
          font-size: 13px;
          font-weight: 600;
          color: ${accent};
          text-transform: uppercase;
          margin-top: 3px;
        }
        .contacts {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          font-size: 11px;
          color: #475569;
          margin-top: 8px;
        }
        .contacts a {
          color: #475569;
          text-decoration: none;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="name">${escapeHtml(personalInfo.name)}</div>
        <div class="title">${escapeHtml(personalInfo.title || 'Student')}</div>
        <div class="contacts">
          ${personalInfo.email ? `<span>✉ ${escapeHtml(personalInfo.email)}</span>` : ''}
          ${personalInfo.phone ? `<span>📞 ${escapeHtml(personalInfo.phone)}</span>` : ''}
          ${personalInfo.address ? `<span>📍 ${escapeHtml(personalInfo.address)}</span>` : ''}
          ${socialLinks.linkedin ? `<span>in: <a href="https://${socialLinks.linkedin}">${escapeHtml(socialLinks.linkedin)}</a></span>` : ''}
          ${socialLinks.github ? `<span>git: <a href="https://${socialLinks.github}">${escapeHtml(socialLinks.github)}</a></span>` : ''}
        </div>
      </div>

      ${personalInfo.summary ? `
        <div style="font-size: 12px; color: #475569; margin-bottom: 15px;">
          ${escapeHtml(personalInfo.summary)}
        </div>
      ` : ''}

      <!-- RENDER Education FIRST for Student template -->
      ${renderSectionHtml('education')}
      ${renderSectionHtml('projects')}
      ${renderSectionHtml('internships')}
      
      <!-- Render the rest -->
      ${resume.sectionOrder.filter(s => s !== 'education' && s !== 'projects' && s !== 'internships').map(s => renderSectionHtml(s)).join('')}
    </body>
    </html>
  `;
}

// ==========================================
// TEMPLATE 8: FRESHER (COMPACT FOCUSSED SINGLE PAGE)
// ==========================================
function renderFresherTemplate(resume: Resume, globalCss: string, accent: string): string {
  const { personalInfo, socialLinks } = resume;

  const renderSectionHtml = (section: string) => {
    switch (section) {
      case 'education':
        return resume.education.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent}; font-size: 11.5px; margin-top: 12px; margin-bottom: 6px;">Education</div>
          ${resume.education.map(e => `
            <div class="entry-container" style="margin-bottom: 6px;">
              <div class="entry-header" style="font-size: 11px;">
                <span>${escapeHtml(e.school)}</span>
                <span style="font-weight: normal; font-size: 10px; color: #64748b;">${escapeHtml(e.startDate)} – ${e.isCurrent ? 'Present' : escapeHtml(e.endDate)}</span>
              </div>
              <div class="entry-subheader" style="font-size: 10.5px;">
                <span>${escapeHtml(e.degree)} in ${escapeHtml(e.fieldOfStudy)}</span>
              </div>
            </div>
          `).join('')}
        `;
      case 'projects':
        return resume.projects.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent}; font-size: 11.5px; margin-top: 12px; margin-bottom: 6px;">Projects</div>
          ${resume.projects.map(p => `
            <div class="entry-container" style="margin-bottom: 6px;">
              <div class="entry-header" style="font-size: 11px;">
                <span>${escapeHtml(p.name)} (${escapeHtml(p.role)})</span>
                <span style="font-weight: normal; font-size: 10px; color: #64748b;">${escapeHtml(p.startDate)}</span>
              </div>
              <div class="entry-description" style="font-size: 10.5px; margin-top: 2px;">${escapeHtml(p.description)}</div>
            </div>
          `).join('')}
        `;
      case 'skills':
        return resume.skills.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent}; font-size: 11.5px; margin-top: 12px; margin-bottom: 6px;">Technical Skills</div>
          <div style="margin-bottom: 6px;">
            ${resume.skills.map(s => `<span class="badge" style="background-color: #f1f5f9; padding: 2px 5px; font-size: 9.5px; border-radius: 3px; margin-bottom: 4px;">${escapeHtml(s.name)}</span>`).join('')}
          </div>
        `;
      case 'certifications':
        return resume.certifications.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent}; font-size: 11.5px; margin-top: 12px; margin-bottom: 6px;">Certifications</div>
          ${resume.certifications.map(c => `
            <div class="entry-container" style="margin-bottom: 4px; font-size: 10.5px;">
              <strong>${escapeHtml(c.name)}</strong> - ${escapeHtml(c.issuer)} (${escapeHtml(c.date)})
            </div>
          `).join('')}
        `;
      case 'languages':
        return resume.languages.length === 0 ? '' : `
          <div class="section-title" style="color: ${accent}; border-bottom-color: ${accent}; font-size: 11.5px; margin-top: 12px; margin-bottom: 6px;">Languages</div>
          <div style="font-size: 10.5px;">
            ${resume.languages.map(l => `<strong>${escapeHtml(l.name)}</strong> (${escapeHtml(l.proficiency)})`).join(', ')}
          </div>
        `;
      default:
        return '';
    }
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        ${globalCss}
        body {
          padding: 25px;
          font-size: 11px;
          line-height: 1.35;
        }
        .header {
          text-align: center;
          margin-bottom: 12px;
        }
        .name {
          font-size: 20px;
          font-weight: bold;
          color: #0f172a;
        }
        .title {
          font-size: 11px;
          font-weight: bold;
          color: ${accent};
          text-transform: uppercase;
        }
        .contacts {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 10px;
          font-size: 10px;
          color: #64748b;
          margin-top: 5px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="name">${escapeHtml(personalInfo.name)}</div>
        <div class="title">${escapeHtml(personalInfo.title || 'Candidate')}</div>
        <div class="contacts">
          ${personalInfo.email ? `<span>Email: ${escapeHtml(personalInfo.email)}</span>` : ''}
          ${personalInfo.phone ? `<span>| Phone: ${escapeHtml(personalInfo.phone)}</span>` : ''}
          ${personalInfo.address ? `<span>| Location: ${escapeHtml(personalInfo.address)}</span>` : ''}
          ${socialLinks.linkedin ? `<span>| LinkedIn: ${escapeHtml(socialLinks.linkedin)}</span>` : ''}
        </div>
      </div>

      ${personalInfo.summary ? `
        <div style="font-size: 11px; color: #475569; margin-bottom: 10px; text-align: justify;">
          ${escapeHtml(personalInfo.summary)}
        </div>
      ` : ''}

      <!-- Order for Freshers: Skills -> Education -> Projects -> Certifications -->
      ${renderSectionHtml('skills')}
      ${renderSectionHtml('education')}
      ${renderSectionHtml('projects')}
      ${renderSectionHtml('certifications')}
      ${renderSectionHtml('languages')}
    </body>
    </html>
  `;
}

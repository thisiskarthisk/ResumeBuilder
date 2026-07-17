import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Platform,
  Dimensions,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/hooks/use-theme';
import { useResumeStore } from '@/store/resumeStore';
import { TEMPLATES } from '@/templates/resumeTemplates';
import { analyzeResume } from '@/utils/smartFeatures';
import { Resume, EducationEntry, WorkExperienceEntry, InternshipEntry, ProjectEntry, SkillEntry, CertificationEntry, AchievementEntry, LanguageEntry, InterestEntry, ReferenceEntry } from '@/types/resume';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  RotateCw,
  Plus,
  Trash2,
  Check,
  ChevronUp,
  ChevronDown,
  Eye,
  Sliders,
  AlertTriangle,
  Lightbulb,
  FileCheck,
  Award,
  LogOut,
  Briefcase,
  GraduationCap,
  Wrench,
  Globe,
  Heart,
  Link,
  BookOpen,
  User,
} from 'lucide-react-native';

const { width: windowWidth } = Dimensions.get('window');
const isLargeScreen = windowWidth >= 1024;

const STEPS = [
  { id: 'personal', name: 'Profile info', icon: User },
  { id: 'summary', name: 'Summary', icon: BookOpen },
  { id: 'experience', name: 'Work History', icon: Briefcase },
  { id: 'education', name: 'Education', icon: GraduationCap },
  { id: 'skills', name: 'Skills & Tools', icon: Wrench },
  { id: 'projects', name: 'Projects', icon: Award },
  { id: 'additional', name: 'More Details', icon: Globe },
  { id: 'reorder', name: 'Rearrange', icon: Sliders },
  { id: 'smart', name: 'Smart Review', icon: Sparkles },
];

export default function BuilderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();

  // Store
  const {
    resumes,
    updateResume,
    undo,
    redo,
    canUndo,
    canRedo,
    setActiveResumeId,
    settings,
    renameResume,
  } = useResumeStore();

  const globalResume = resumes.find(r => r.id === id);

  // Active step state
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const activeStep = STEPS[currentStepIndex];

  // Local state copy for high-performance editing (avoids global state lag on keystrokes)
  const [localResume, setLocalResume] = useState<Resume | null>(null);
  
  // Track last global update to prevent overriding local typing
  const lastSyncId = useRef<string>('');

  useEffect(() => {
    if (globalResume && (!localResume || globalResume.updatedAt !== lastSyncId.current)) {
      setLocalResume(JSON.parse(JSON.stringify(globalResume)));
      lastSyncId.current = globalResume.updatedAt;
    }
  }, [globalResume]);

  useEffect(() => {
    setActiveResumeId(id || null);
  }, [id]);

  if (!localResume) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>Loading Resume...</Text>
      </View>
    );
  }

  // Smart suggestions report
  const report = analyzeResume(localResume);

  // Sync function to write local changes to global Zustand store & history
  const syncWithStore = (updatedFields: Partial<Resume>) => {
    if (!id) return;
    
    // Merge updates into current local state
    const nextLocal = {
      ...localResume,
      ...updatedFields,
      updatedAt: new Date().toISOString(),
    };
    
    setLocalResume(nextLocal);
    
    // Commit to global Zustand store (triggers auto-save & undo push)
    updateResume(id, updatedFields);
    
    // Update local sync tracker so useEffect doesn't trigger a reset
    lastSyncId.current = nextLocal.updatedAt;
  };

  // Generic text field editor
  const handleFieldChange = (section: 'personalInfo' | 'socialLinks', field: string, value: string) => {
    const updated = {
      ...localResume[section],
      [field]: value,
    };
    
    // Direct local state update for fast typing
    setLocalResume({
      ...localResume,
      [section]: updated,
    });
  };

  // Sync text field to store on blur (focus loss)
  const handleFieldBlur = (section: 'personalInfo' | 'socialLinks') => {
    syncWithStore({
      [section]: { ...localResume[section] },
    });
  };

  const handleSummaryBlur = (val: string) => {
    syncWithStore({
      personalInfo: {
        ...localResume.personalInfo,
        summary: val,
      }
    });
  };

  // Dynamic Item list updates
  const addArrayItem = (field: 'workExperience' | 'education' | 'projects' | 'skills' | 'certifications' | 'achievements' | 'languages' | 'interests' | 'references' | 'internships', defaultItem: any) => {
    const newList = [...(localResume[field] as any[]), defaultItem];
    syncWithStore({ [field]: newList });
  };

  const updateArrayItem = (field: 'workExperience' | 'education' | 'projects' | 'skills' | 'certifications' | 'achievements' | 'languages' | 'interests' | 'references' | 'internships', itemId: string, updatedValues: any) => {
    const newList = (localResume[field] as any[]).map(item =>
      item.id === itemId ? { ...item, ...updatedValues } : item
    );
    // Local copy update for fast editing
    setLocalResume({
      ...localResume,
      [field]: newList,
    });
  };

  const blurArrayItem = (field: 'workExperience' | 'education' | 'projects' | 'skills' | 'certifications' | 'achievements' | 'languages' | 'interests' | 'references' | 'internships') => {
    syncWithStore({
      [field]: localResume[field]
    });
  };

  const removeArrayItem = (field: 'workExperience' | 'education' | 'projects' | 'skills' | 'certifications' | 'achievements' | 'languages' | 'interests' | 'references' | 'internships', itemId: string) => {
    const newList = (localResume[field] as any[]).filter(item => item.id !== itemId);
    syncWithStore({ [field]: newList });
  };

  // Section Ordering
  const moveSection = (direction: 'up' | 'down', index: number) => {
    const nextIndex = direction === 'up' ? index - 1 : index + 1;
    if (nextIndex < 0 || nextIndex >= localResume.sectionOrder.length) return;

    const newOrder = [...localResume.sectionOrder];
    // Swap items
    const temp = newOrder[index];
    newOrder[index] = newOrder[nextIndex];
    newOrder[nextIndex] = temp;

    syncWithStore({ sectionOrder: newOrder });
  };

  // Undo/Redo Wrap
  const handleUndo = () => {
    if (id && canUndo(id)) {
      undo(id);
    }
  };

  const handleRedo = () => {
    if (id && canRedo(id)) {
      redo(id);
    }
  };

  // Prev / Next Step
  const handleNextStep = () => {
    if (currentStepIndex < STEPS.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      // Last step: take them to preview & print
      router.push(`/preview/${id}`);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  // RENDERING SECTIONS

  // 1. Personal & Socials Form
  const renderPersonalStep = () => {
    const p = localResume.personalInfo;
    const s = localResume.socialLinks;
    return (
      <View style={styles.formSection}>
        <Text style={[styles.formStepTitle, { color: theme.text }]}>Personal Contact Info</Text>
        <Text style={[styles.formStepSubtitle, { color: theme.textSecondary }]}>Add your primary contact details. Make sure your email and phone are correct.</Text>
        
        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Full Name</Text>
          <TextInput
            value={p.name}
            onChangeText={(val) => handleFieldChange('personalInfo', 'name', val)}
            onBlur={() => handleFieldBlur('personalInfo')}
            style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
            placeholder="e.g. John Doe"
            placeholderTextColor={theme.textMuted}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Professional Title</Text>
          <TextInput
            value={p.title}
            onChangeText={(val) => handleFieldChange('personalInfo', 'title', val)}
            onBlur={() => handleFieldBlur('personalInfo')}
            style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
            placeholder="e.g. Lead Product Designer"
            placeholderTextColor={theme.textMuted}
          />
        </View>

        <View style={styles.inputGrid}>
          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Email</Text>
            <TextInput
              value={p.email}
              onChangeText={(val) => handleFieldChange('personalInfo', 'email', val)}
              onBlur={() => handleFieldBlur('personalInfo')}
              keyboardType="email-address"
              style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
              placeholder="e.g. email@provider.com"
              placeholderTextColor={theme.textMuted}
            />
          </View>

          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Phone</Text>
            <TextInput
              value={p.phone}
              onChangeText={(val) => handleFieldChange('personalInfo', 'phone', val)}
              onBlur={() => handleFieldBlur('personalInfo')}
              keyboardType="phone-pad"
              style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
              placeholder="e.g. +1 (555) 019-2834"
              placeholderTextColor={theme.textMuted}
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Address / Location</Text>
          <TextInput
            value={p.address}
            onChangeText={(val) => handleFieldChange('personalInfo', 'address', val)}
            onBlur={() => handleFieldBlur('personalInfo')}
            style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
            placeholder="e.g. New York, NY (or Remote)"
            placeholderTextColor={theme.textMuted}
          />
        </View>

        <Text style={[styles.formSubDivider, { color: theme.text, borderBottomColor: theme.cardBorder }]}>Social Profiles</Text>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>LinkedIn URL</Text>
          <TextInput
            value={s.linkedin}
            onChangeText={(val) => handleFieldChange('socialLinks', 'linkedin', val)}
            onBlur={() => handleFieldBlur('socialLinks')}
            style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
            placeholder="linkedin.com/in/username"
            placeholderTextColor={theme.textMuted}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>GitHub Profile URL</Text>
          <TextInput
            value={s.github}
            onChangeText={(val) => handleFieldChange('socialLinks', 'github', val)}
            onBlur={() => handleFieldBlur('socialLinks')}
            style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
            placeholder="github.com/username"
            placeholderTextColor={theme.textMuted}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Personal Portfolio / Website</Text>
          <TextInput
            value={s.portfolio}
            onChangeText={(val) => handleFieldChange('socialLinks', 'portfolio', val)}
            onBlur={() => handleFieldBlur('socialLinks')}
            style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
            placeholder="myportfolio.dev"
            placeholderTextColor={theme.textMuted}
          />
        </View>
      </View>
    );
  };

  // 2. Summary Step
  const renderSummaryStep = () => {
    return (
      <View style={styles.formSection}>
        <Text style={[styles.formStepTitle, { color: theme.text }]}>Professional Summary</Text>
        <Text style={[styles.formStepSubtitle, { color: theme.textSecondary }]}>
          A brief 3-4 sentence paragraph highlighting your core capabilities, experience levels, and what value you bring to an employer.
        </Text>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Summary Statement</Text>
          <TextInput
            multiline
            numberOfLines={6}
            value={localResume.personalInfo.summary}
            onChangeText={(val) => {
              setLocalResume({
                ...localResume,
                personalInfo: {
                  ...localResume.personalInfo,
                  summary: val
                }
              });
            }}
            onBlur={() => handleSummaryBlur(localResume.personalInfo.summary)}
            style={[styles.formTextArea, { color: theme.text, borderColor: theme.cardBorder }]}
            placeholder="e.g. Results-driven Frontend Engineer with 5+ years experience building SaaS dashboards. Expert in React and TypeScript. Passionate about web accessibilities..."
            placeholderTextColor={theme.textMuted}
          />
        </View>

        {/* Tip Box */}
        <View style={[styles.tipBox, { backgroundColor: theme.primaryLight }]}>
          <Lightbulb size={18} color={theme.primary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.tipTitle, { color: theme.primary }]}>Pro Writing Tip</Text>
            <Text style={[styles.tipDesc, { color: theme.textSecondary }]}>
              Keep it concise and focus on measurable outcomes. Instead of "I am good at teamwork", write "Collaborated in agile teams of 6 to release products 2 weeks ahead of schedule."
            </Text>
          </View>
        </View>
      </View>
    );
  };

  // 3. Work Experience Step
  const renderExperienceStep = () => {
    const list = localResume.workExperience;
    return (
      <View style={styles.formSection}>
        <Text style={[styles.formStepTitle, { color: theme.text }]}>Work Experience</Text>
        <Text style={[styles.formStepSubtitle, { color: theme.textSecondary }]}>List your recent professional job roles. Provide dates, locations, and descriptions.</Text>
        
        {list.map((work, index) => (
          <View key={work.id} style={[styles.arrayCard, { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder }]}>
            <View style={styles.arrayCardHeader}>
              <Text style={[styles.arrayCardTitle, { color: theme.text }]}>
                {work.position || 'Untitled Position'} at {work.company || 'Untitled Company'}
              </Text>
              <TouchableOpacity 
                onPress={() => removeArrayItem('workExperience', work.id)}
                style={styles.arrayDeleteBtn}
              >
                <Trash2 size={16} color={theme.error} />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGrid}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Job Title / Position</Text>
                <TextInput
                  value={work.position}
                  onChangeText={(val) => updateArrayItem('workExperience', work.id, { position: val })}
                  onBlur={() => blurArrayItem('workExperience')}
                  style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
                  placeholder="e.g. Senior Frontend Engineer"
                  placeholderTextColor={theme.textMuted}
                />
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Company Name</Text>
                <TextInput
                  value={work.company}
                  onChangeText={(val) => updateArrayItem('workExperience', work.id, { company: val })}
                  onBlur={() => blurArrayItem('workExperience')}
                  style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
                  placeholder="e.g. Google LLC"
                  placeholderTextColor={theme.textMuted}
                />
              </View>
            </View>

            <View style={styles.inputGrid}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Location</Text>
                <TextInput
                  value={work.location}
                  onChangeText={(val) => updateArrayItem('workExperience', work.id, { location: val })}
                  onBlur={() => blurArrayItem('workExperience')}
                  style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
                  placeholder="e.g. London, UK (or Remote)"
                  placeholderTextColor={theme.textMuted}
                />
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Start Date</Text>
                <TextInput
                  value={work.startDate}
                  onChangeText={(val) => updateArrayItem('workExperience', work.id, { startDate: val })}
                  onBlur={() => blurArrayItem('workExperience')}
                  style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
                  placeholder="e.g. 2022-06"
                  placeholderTextColor={theme.textMuted}
                />
              </View>
            </View>

            <View style={styles.inputGrid}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>End Date</Text>
                <TextInput
                  value={work.endDate}
                  onChangeText={(val) => updateArrayItem('workExperience', work.id, { endDate: val })}
                  onBlur={() => blurArrayItem('workExperience')}
                  editable={!work.isCurrent}
                  style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }, work.isCurrent && { opacity: 0.5 }]}
                  placeholder="e.g. 2024-05"
                  placeholderTextColor={theme.textMuted}
                />
              </View>

              <View style={[styles.checkboxGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Currently Work Here</Text>
                <Switch
                  value={work.isCurrent}
                  onValueChange={(val) => {
                    updateArrayItem('workExperience', work.id, { isCurrent: val, endDate: val ? '' : work.endDate });
                    // Sync switch immediately
                    setTimeout(() => syncWithStore({ workExperience: (localResume.workExperience.map(item => item.id === work.id ? { ...item, isCurrent: val, endDate: val ? '' : item.endDate } : item)) }), 100);
                  }}
                  trackColor={{ false: theme.cardBorder, true: theme.primary }}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Description / Achievements</Text>
              <TextInput
                multiline
                numberOfLines={4}
                value={work.description}
                onChangeText={(val) => updateArrayItem('workExperience', work.id, { description: val })}
                onBlur={() => blurArrayItem('workExperience')}
                style={[styles.formTextArea, { color: theme.text, borderColor: theme.cardBorder, height: 100 }]}
                placeholder="• Led development of SaaS web panels using React.&#10;• Reduced load times by 20% by refactoring image handling code.&#10;• Mentored 3 junior developers."
                placeholderTextColor={theme.textMuted}
              />
            </View>
          </View>
        ))}

        <TouchableOpacity
          style={[styles.addBtn, { borderColor: theme.primary }]}
          onPress={() => addArrayItem('workExperience', {
            id: 'work_' + Math.random().toString(36).substring(2, 9),
            company: '',
            position: '',
            location: '',
            startDate: '',
            endDate: '',
            description: '',
            isCurrent: false,
          })}
        >
          <Plus size={16} color={theme.primary} />
          <Text style={[styles.addBtnText, { color: theme.primary }]}>Add Work Experience</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // 4. Education Step
  const renderEducationStep = () => {
    const list = localResume.education;
    return (
      <View style={styles.formSection}>
        <Text style={[styles.formStepTitle, { color: theme.text }]}>Education History</Text>
        <Text style={[styles.formStepSubtitle, { color: theme.textSecondary }]}>List your college degrees, diplomas, high school studies or special courses.</Text>
        
        {list.map((edu, index) => (
          <View key={edu.id} style={[styles.arrayCard, { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder }]}>
            <View style={styles.arrayCardHeader}>
              <Text style={[styles.arrayCardTitle, { color: theme.text }]}>
                {edu.degree || 'Degree'} in {edu.fieldOfStudy || 'Field of Study'}
              </Text>
              <TouchableOpacity 
                onPress={() => removeArrayItem('education', edu.id)}
                style={styles.arrayDeleteBtn}
              >
                <Trash2 size={16} color={theme.error} />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>School / University Name</Text>
              <TextInput
                value={edu.school}
                onChangeText={(val) => updateArrayItem('education', edu.id, { school: val })}
                onBlur={() => blurArrayItem('education')}
                style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
                placeholder="e.g. Harvard University"
                placeholderTextColor={theme.textMuted}
              />
            </View>

            <View style={styles.inputGrid}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Degree Obtained</Text>
                <TextInput
                  value={edu.degree}
                  onChangeText={(val) => updateArrayItem('education', edu.id, { degree: val })}
                  onBlur={() => blurArrayItem('education')}
                  style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
                  placeholder="e.g. B.S. or M.S."
                  placeholderTextColor={theme.textMuted}
                />
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Field of Study</Text>
                <TextInput
                  value={edu.fieldOfStudy}
                  onChangeText={(val) => updateArrayItem('education', edu.id, { fieldOfStudy: val })}
                  onBlur={() => blurArrayItem('education')}
                  style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
                  placeholder="e.g. Computer Science"
                  placeholderTextColor={theme.textMuted}
                />
              </View>
            </View>

            <View style={styles.inputGrid}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Start Date</Text>
                <TextInput
                  value={edu.startDate}
                  onChangeText={(val) => updateArrayItem('education', edu.id, { startDate: val })}
                  onBlur={() => blurArrayItem('education')}
                  style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
                  placeholder="e.g. 2018-09"
                  placeholderTextColor={theme.textMuted}
                />
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>End Date</Text>
                <TextInput
                  value={edu.endDate}
                  onChangeText={(val) => updateArrayItem('education', edu.id, { endDate: val })}
                  onBlur={() => blurArrayItem('education')}
                  editable={!edu.isCurrent}
                  style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }, edu.isCurrent && { opacity: 0.5 }]}
                  placeholder="e.g. 2022-05"
                  placeholderTextColor={theme.textMuted}
                />
              </View>
            </View>

            <View style={styles.checkboxGroup}>
              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Currently Enrolled</Text>
              <Switch
                value={edu.isCurrent}
                onValueChange={(val) => {
                  updateArrayItem('education', edu.id, { isCurrent: val, endDate: val ? '' : edu.endDate });
                  setTimeout(() => syncWithStore({ education: (localResume.education.map(item => item.id === edu.id ? { ...item, isCurrent: val, endDate: val ? '' : item.endDate } : item)) }), 100);
                }}
                trackColor={{ false: theme.cardBorder, true: theme.primary }}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Notes / Relevant courses (Optional)</Text>
              <TextInput
                multiline
                numberOfLines={2}
                value={edu.description}
                onChangeText={(val) => updateArrayItem('education', edu.id, { description: val })}
                onBlur={() => blurArrayItem('education')}
                style={[styles.formTextArea, { color: theme.text, borderColor: theme.cardBorder, height: 60 }]}
                placeholder="e.g. Graduated with Honors. Special focus on Distributed Systems."
                placeholderTextColor={theme.textMuted}
              />
            </View>
          </View>
        ))}

        <TouchableOpacity
          style={[styles.addBtn, { borderColor: theme.primary }]}
          onPress={() => addArrayItem('education', {
            id: 'edu_' + Math.random().toString(36).substring(2, 9),
            school: '',
            degree: '',
            fieldOfStudy: '',
            startDate: '',
            endDate: '',
            description: '',
            isCurrent: false,
          })}
        >
          <Plus size={16} color={theme.primary} />
          <Text style={[styles.addBtnText, { color: theme.primary }]}>Add Education</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // 5. Skills Step
  const renderSkillsStep = () => {
    const list = localResume.skills;
    return (
      <View style={styles.formSection}>
        <Text style={[styles.formStepTitle, { color: theme.text }]}>Skills & Competencies</Text>
        <Text style={[styles.formStepSubtitle, { color: theme.textSecondary }]}>Add your technical, design, or professional skills and rate your confidence level.</Text>
        
        {list.map((skill, index) => (
          <View key={skill.id} style={[styles.skillRowItem, { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder }]}>
            <TextInput
              value={skill.name}
              onChangeText={(val) => updateArrayItem('skills', skill.id, { name: val })}
              onBlur={() => blurArrayItem('skills')}
              style={[styles.skillInput, { color: theme.text, borderColor: theme.cardBorder }]}
              placeholder="e.g. React / TypeScript"
              placeholderTextColor={theme.textMuted}
            />

            <View style={styles.levelGroup}>
              {(['Intermediate', 'Expert', 'Expert/Lead'] as const).map(lvl => (
                <TouchableOpacity
                  key={lvl}
                  onPress={() => {
                    updateArrayItem('skills', skill.id, { level: lvl });
                    setTimeout(() => syncWithStore({ skills: localResume.skills.map(s => s.id === skill.id ? { ...s, level: lvl } : s) }), 100);
                  }}
                  style={[
                    styles.levelBtn,
                    { backgroundColor: theme.card },
                    skill.level === lvl && { backgroundColor: theme.primaryLight, borderColor: theme.primary }
                  ]}
                >
                  <Text style={[
                    styles.levelBtnText,
                    { color: theme.textSecondary },
                    skill.level === lvl && { color: theme.primary, fontWeight: '700' }
                  ]}>
                    {lvl.replace('Expert/', '')}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity 
              onPress={() => removeArrayItem('skills', skill.id)}
              style={styles.skillRowDeleteBtn}
            >
              <Trash2 size={16} color={theme.error} />
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity
          style={[styles.addBtn, { borderColor: theme.primary }]}
          onPress={() => addArrayItem('skills', {
            id: 'skill_' + Math.random().toString(36).substring(2, 9),
            name: '',
            level: 'Expert',
          })}
        >
          <Plus size={16} color={theme.primary} />
          <Text style={[styles.addBtnText, { color: theme.primary }]}>Add Skill</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // 6. Projects Step
  const renderProjectsStep = () => {
    const list = localResume.projects;
    return (
      <View style={styles.formSection}>
        <Text style={[styles.formStepTitle, { color: theme.text }]}>Projects</Text>
        <Text style={[styles.formStepSubtitle, { color: theme.textSecondary }]}>Showcase academic, freelance or open-source projects. Link URLs where available.</Text>
        
        {list.map((proj, index) => (
          <View key={proj.id} style={[styles.arrayCard, { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder }]}>
            <View style={styles.arrayCardHeader}>
              <Text style={[styles.arrayCardTitle, { color: theme.text }]}>
                {proj.name || 'Untitled Project'}
              </Text>
              <TouchableOpacity 
                onPress={() => removeArrayItem('projects', proj.id)}
                style={styles.arrayDeleteBtn}
              >
                <Trash2 size={16} color={theme.error} />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGrid}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Project Name</Text>
                <TextInput
                  value={proj.name}
                  onChangeText={(val) => updateArrayItem('projects', proj.id, { name: val })}
                  onBlur={() => blurArrayItem('projects')}
                  style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
                  placeholder="e.g. FitPulse App"
                  placeholderTextColor={theme.textMuted}
                />
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Your Role</Text>
                <TextInput
                  value={proj.role}
                  onChangeText={(val) => updateArrayItem('projects', proj.id, { role: val })}
                  onBlur={() => blurArrayItem('projects')}
                  style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
                  placeholder="e.g. Creator / Solo Dev"
                  placeholderTextColor={theme.textMuted}
                />
              </View>
            </View>

            <View style={styles.inputGrid}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Project Link / URL</Text>
                <TextInput
                  value={proj.url}
                  onChangeText={(val) => updateArrayItem('projects', proj.id, { url: val })}
                  onBlur={() => blurArrayItem('projects')}
                  style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
                  placeholder="e.g. github.com/fitpulse"
                  placeholderTextColor={theme.textMuted}
                />
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Completion Date</Text>
                <TextInput
                  value={proj.startDate}
                  onChangeText={(val) => updateArrayItem('projects', proj.id, { startDate: val })}
                  onBlur={() => blurArrayItem('projects')}
                  style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder }]}
                  placeholder="e.g. 2023-12"
                  placeholderTextColor={theme.textMuted}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Project Summary</Text>
              <TextInput
                multiline
                numberOfLines={3}
                value={proj.description}
                onChangeText={(val) => updateArrayItem('projects', proj.id, { description: val })}
                onBlur={() => blurArrayItem('projects')}
                style={[styles.formTextArea, { color: theme.text, borderColor: theme.cardBorder, height: 70 }]}
                placeholder="What technologies did you use? What was the outcome?"
                placeholderTextColor={theme.textMuted}
              />
            </View>
          </View>
        ))}

        <TouchableOpacity
          style={[styles.addBtn, { borderColor: theme.primary }]}
          onPress={() => addArrayItem('projects', {
            id: 'proj_' + Math.random().toString(36).substring(2, 9),
            name: '',
            role: '',
            url: '',
            startDate: '',
            endDate: '',
            description: '',
          })}
        >
          <Plus size={16} color={theme.primary} />
          <Text style={[styles.addBtnText, { color: theme.primary }]}>Add Project</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // 7. Additional Details (Certifications, Languages, References, Interests)
  const renderAdditionalStep = () => {
    return (
      <View style={styles.formSection}>
        <Text style={[styles.formStepTitle, { color: theme.text }]}>Additional Professional Sections</Text>
        <Text style={[styles.formStepSubtitle, { color: theme.textSecondary }]}>Fill in your Languages, Certifications, and References to round out your profile.</Text>

        {/* LANGUAGES */}
        <Text style={[styles.formSubDivider, { color: theme.text, borderBottomColor: theme.cardBorder }]}>Languages</Text>
        {localResume.languages.map(lang => (
          <View key={lang.id} style={styles.miniListRow}>
            <TextInput
              value={lang.name}
              onChangeText={(val) => updateArrayItem('languages', lang.id, { name: val })}
              onBlur={() => blurArrayItem('languages')}
              style={[styles.miniInput, { color: theme.text, borderColor: theme.cardBorder, flex: 2 }]}
              placeholder="Language (e.g. French)"
              placeholderTextColor={theme.textMuted}
            />

            <TextInput
              value={lang.proficiency}
              onChangeText={(val) => updateArrayItem('languages', lang.id, { proficiency: val })}
              onBlur={() => blurArrayItem('languages')}
              style={[styles.miniInput, { color: theme.text, borderColor: theme.cardBorder, flex: 2 }]}
              placeholder="e.g. Native or Fluent"
              placeholderTextColor={theme.textMuted}
            />

            <TouchableOpacity onPress={() => removeArrayItem('languages', lang.id)} style={styles.miniDeleteBtn}>
              <Trash2 size={16} color={theme.error} />
            </TouchableOpacity>
          </View>
        ))}
        
        <TouchableOpacity
          style={[styles.addBtnMini, { borderColor: theme.primary }]}
          onPress={() => addArrayItem('languages', {
            id: 'lang_' + Math.random().toString(36).substring(2, 9),
            name: '',
            proficiency: 'Fluent',
          })}
        >
          <Plus size={14} color={theme.primary} />
          <Text style={[styles.addBtnMiniText, { color: theme.primary }]}>Add Language</Text>
        </TouchableOpacity>

        {/* CERTIFICATIONS */}
        <Text style={[styles.formSubDivider, { color: theme.text, borderBottomColor: theme.cardBorder, marginTop: 24 }]}>Certifications</Text>
        {localResume.certifications.map(cert => (
          <View key={cert.id} style={[styles.arrayCard, { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder, padding: 12 }]}>
            <View style={styles.arrayCardHeader}>
              <Text style={[styles.arrayCardTitle, { color: theme.text, fontSize: 13 }]}>{cert.name || 'Certification'}</Text>
              <TouchableOpacity onPress={() => removeArrayItem('certifications', cert.id)}>
                <Trash2 size={15} color={theme.error} />
              </TouchableOpacity>
            </View>
            <View style={styles.inputGrid}>
              <TextInput
                value={cert.name}
                onChangeText={(val) => updateArrayItem('certifications', cert.id, { name: val })}
                onBlur={() => blurArrayItem('certifications')}
                style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder, flex: 1, height: 34 }]}
                placeholder="Name (e.g. AWS Cloud Practitioner)"
                placeholderTextColor={theme.textMuted}
              />
              <TextInput
                value={cert.issuer}
                onChangeText={(val) => updateArrayItem('certifications', cert.id, { issuer: val })}
                onBlur={() => blurArrayItem('certifications')}
                style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder, flex: 1, height: 34 }]}
                placeholder="Issuer (e.g. Amazon Web Services)"
                placeholderTextColor={theme.textMuted}
              />
            </View>
            <View style={[styles.inputGrid, { marginTop: 6 }]}>
              <TextInput
                value={cert.date}
                onChangeText={(val) => updateArrayItem('certifications', cert.id, { date: val })}
                onBlur={() => blurArrayItem('certifications')}
                style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder, flex: 1, height: 34 }]}
                placeholder="Date (e.g. 2023-08)"
                placeholderTextColor={theme.textMuted}
              />
            </View>
          </View>
        ))}
        
        <TouchableOpacity
          style={[styles.addBtnMini, { borderColor: theme.primary }]}
          onPress={() => addArrayItem('certifications', {
            id: 'cert_' + Math.random().toString(36).substring(2, 9),
            name: '',
            issuer: '',
            date: '',
            url: '',
          })}
        >
          <Plus size={14} color={theme.primary} />
          <Text style={[styles.addBtnMiniText, { color: theme.primary }]}>Add Certification</Text>
        </TouchableOpacity>

        {/* REFERENCES */}
        <Text style={[styles.formSubDivider, { color: theme.text, borderBottomColor: theme.cardBorder, marginTop: 24 }]}>Professional References</Text>
        {localResume.references.map(ref => (
          <View key={ref.id} style={[styles.arrayCard, { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder, padding: 12 }]}>
            <View style={styles.arrayCardHeader}>
              <Text style={[styles.arrayCardTitle, { color: theme.text, fontSize: 13 }]}>{ref.name || 'Reference Contact'}</Text>
              <TouchableOpacity onPress={() => removeArrayItem('references', ref.id)}>
                <Trash2 size={15} color={theme.error} />
              </TouchableOpacity>
            </View>
            <View style={styles.inputGrid}>
              <TextInput
                value={ref.name}
                onChangeText={(val) => updateArrayItem('references', ref.id, { name: val })}
                onBlur={() => blurArrayItem('references')}
                style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder, flex: 1, height: 34 }]}
                placeholder="Reference Name"
                placeholderTextColor={theme.textMuted}
              />
              <TextInput
                value={ref.position}
                onChangeText={(val) => updateArrayItem('references', ref.id, { position: val })}
                onBlur={() => blurArrayItem('references')}
                style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder, flex: 1, height: 34 }]}
                placeholder="e.g. VP of Engineering"
                placeholderTextColor={theme.textMuted}
              />
            </View>
            <View style={[styles.inputGrid, { marginTop: 6 }]}>
              <TextInput
                value={ref.company}
                onChangeText={(val) => updateArrayItem('references', ref.id, { company: val })}
                onBlur={() => blurArrayItem('references')}
                style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder, flex: 1, height: 34 }]}
                placeholder="Company Name"
                placeholderTextColor={theme.textMuted}
              />
              <TextInput
                value={ref.email}
                onChangeText={(val) => updateArrayItem('references', ref.id, { email: val })}
                onBlur={() => blurArrayItem('references')}
                style={[styles.formInput, { color: theme.text, borderColor: theme.cardBorder, flex: 1, height: 34 }]}
                placeholder="Contact Email"
                placeholderTextColor={theme.textMuted}
              />
            </View>
          </View>
        ))}

        <TouchableOpacity
          style={[styles.addBtnMini, { borderColor: theme.primary }]}
          onPress={() => addArrayItem('references', {
            id: 'ref_' + Math.random().toString(36).substring(2, 9),
            name: '',
            company: '',
            position: '',
            email: '',
            phone: '',
          })}
        >
          <Plus size={14} color={theme.primary} />
          <Text style={[styles.addBtnMiniText, { color: theme.primary }]}>Add Reference</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // 8. Reorder Sections Step
  const renderReorderStep = () => {
    const list = localResume.sectionOrder;
    
    const friendlyNames: { [key: string]: string } = {
      personalInfo: 'Personal Contact Details',
      socialLinks: 'Social Profiles Links',
      workExperience: 'Professional Work Experience',
      education: 'Education History',
      projects: 'Key Projects & Work',
      skills: 'Skills & Tools',
      internships: 'Internship Engagements',
      certifications: 'Licenses & Certifications',
      achievements: 'Key Achievements & Honors',
      languages: 'Spoken Languages',
      interests: 'Interests & Hobbies',
      references: 'References List',
    };

    return (
      <View style={styles.formSection}>
        <Text style={[styles.formStepTitle, { color: theme.text }]}>Rearrange Structure</Text>
        <Text style={[styles.formStepSubtitle, { color: theme.textSecondary }]}>
          Change the order in which sections render on your PDF. Shift items up or down to highlight your strongest qualifications first.
        </Text>

        <View style={styles.reorderList}>
          {list.map((secKey, index) => (
            <View 
              key={secKey} 
              style={[
                styles.reorderCard, 
                { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder }
              ]}
            >
              <Text style={[styles.reorderCardText, { color: theme.text }]}>
                {friendlyNames[secKey] || secKey}
              </Text>
              
              <View style={styles.reorderButtons}>
                <TouchableOpacity
                  onPress={() => moveSection('up', index)}
                  disabled={index === 0}
                  style={[styles.reorderBtn, index === 0 && { opacity: 0.3 }]}
                >
                  <ChevronUp size={16} color={theme.text} />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => moveSection('down', index)}
                  disabled={index === list.length - 1}
                  style={[styles.reorderBtn, index === list.length - 1 && { opacity: 0.3 }]}
                >
                  <ChevronDown size={16} color={theme.text} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  // 9. Smart Audit Report Step
  const renderSmartStep = () => {
    return (
      <View style={styles.formSection}>
        <Text style={[styles.formStepTitle, { color: theme.text }]}>ATS Audit & Review</Text>
        <Text style={[styles.formStepSubtitle, { color: theme.textSecondary }]}>
          Review warnings and professional recommendations before exporting your resume.
        </Text>

        {/* Audit Score Card */}
        <View style={[styles.auditScoreCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Text style={[styles.auditScoreLabel, { color: theme.textSecondary }]}>Profile Strength</Text>
          <Text style={[styles.auditScoreVal, { color: report.completionPercentage > 75 ? theme.success : report.completionPercentage > 40 ? theme.warning : theme.error }]}>
            {report.completionPercentage}%
          </Text>
          <View style={styles.auditBarBg}>
            <View style={[styles.auditBarFill, { width: `${report.completionPercentage}%`, backgroundColor: report.completionPercentage > 75 ? theme.success : report.completionPercentage > 40 ? theme.warning : theme.error }]} />
          </View>
        </View>

        {/* Missing details warnings */}
        <Text style={[styles.formSubDivider, { color: theme.text, borderBottomColor: theme.cardBorder }]}>Missing Details ({report.alerts.length})</Text>
        {report.alerts.length === 0 ? (
          <View style={styles.successBox}>
            <Check size={16} color={theme.success} />
            <Text style={[styles.successText, { color: theme.success }]}>Excellent! All essential contact info and major sections are complete.</Text>
          </View>
        ) : (
          report.alerts.map(alt => (
            <View key={alt.id} style={[styles.alertCard, { backgroundColor: theme.errorLight, borderColor: theme.error + '40' }]}>
              <AlertTriangle size={16} color={theme.error} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.alertMsg, { color: theme.text }]}>{alt.message}</Text>
                <TouchableOpacity onPress={() => {
                  const stepIndex = STEPS.findIndex(s => s.id === (alt.section === 'personalInfo' ? 'personal' : alt.section === 'workExperience' ? 'experience' : alt.section === 'skills' ? 'skills' : alt.section === 'education' ? 'education' : 'personal'));
                  if (stepIndex !== -1) setCurrentStepIndex(stepIndex);
                }}>
                  <Text style={[styles.alertFixLink, { color: theme.primary }]}>Fix section</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        {/* ATS guidelines */}
        <Text style={[styles.formSubDivider, { color: theme.text, borderBottomColor: theme.cardBorder, marginTop: 24 }]}>ATS Parser Suggestions</Text>
        {report.atsSuggestions.map((suggestion, idx) => (
          <View key={idx} style={styles.bulletItem}>
            <Text style={[styles.bulletPoint, { color: theme.primary }]}>•</Text>
            <Text style={[styles.bulletText, { color: theme.text }]}>{suggestion}</Text>
          </View>
        ))}

        {/* Writing recommendations */}
        <Text style={[styles.formSubDivider, { color: theme.text, borderBottomColor: theme.cardBorder, marginTop: 24 }]}>Professional Writing Tips</Text>
        {report.writingTips.map((tip, idx) => (
          <View key={idx} style={styles.bulletItem}>
            <Text style={[styles.bulletPoint, { color: theme.secondary }]}>•</Text>
            <Text style={[styles.bulletText, { color: theme.text }]}>{tip}</Text>
          </View>
        ))}
      </View>
    );
  };

  const renderActiveStepForm = () => {
    switch (activeStep.id) {
      case 'summary':
        return renderSummaryStep();
      case 'experience':
        return renderExperienceStep();
      case 'education':
        return renderEducationStep();
      case 'skills':
        return renderSkillsStep();
      case 'projects':
        return renderProjectsStep();
      case 'additional':
        return renderAdditionalStep();
      case 'reorder':
        return renderReorderStep();
      case 'smart':
        return renderSmartStep();
      case 'personal':
      default:
        return renderPersonalStep();
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
      {/* Top action header */}
      <View style={[styles.header, { borderBottomColor: theme.cardBorder, backgroundColor: theme.card }]}>
        <TouchableOpacity 
          onPress={() => router.push('/')}
          style={styles.backBtn}
        >
          <ArrowLeft size={18} color={theme.text} />
          <Text style={[styles.backBtnText, { color: theme.text }]}>Dashboard</Text>
        </TouchableOpacity>

        <View style={styles.headerTitleWrap}>
          <TextInput
            value={localResume.title}
            onChangeText={(val) => {
              setLocalResume({ ...localResume, title: val });
            }}
            onBlur={() => {
              if (id) renameResume(id, localResume.title.trim());
            }}
            style={[styles.headerTitleInput, { color: theme.text }]}
          />
        </View>

        {/* History actions */}
        <View style={styles.historyGroup}>
          <TouchableOpacity 
            onPress={handleUndo} 
            disabled={!id || !canUndo(id)}
            style={[styles.historyBtn, (!id || !canUndo(id)) && { opacity: 0.3 }]}
          >
            <RotateCcw size={16} color={theme.text} />
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={handleRedo} 
            disabled={!id || !canRedo(id)}
            style={[styles.historyBtn, (!id || !canRedo(id)) && { opacity: 0.3 }]}
          >
            <RotateCw size={16} color={theme.text} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.previewBtnHeader, { backgroundColor: theme.primary }]}
            onPress={() => router.push(`/preview/${id}`)}
          >
            <Eye size={15} color="#fff" />
            <Text style={styles.previewBtnHeaderText}>Preview & PDF</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main dual pane builder */}
      <View style={styles.layoutBody}>
        {/* LEFT NAV PANEL - Steps */}
        <View style={[styles.leftNav, { borderRightColor: theme.cardBorder, backgroundColor: theme.card }]}>
          <Text style={[styles.leftNavTitle, { color: theme.textMuted }]}>BUILDER STEPS</Text>
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isActive = currentStepIndex === idx;
            return (
              <TouchableOpacity
                key={step.id}
                onPress={() => setCurrentStepIndex(idx)}
                style={[
                  styles.navStepItem,
                  isActive && { backgroundColor: theme.primaryLight }
                ]}
              >
                <Icon size={16} color={isActive ? theme.primary : theme.textSecondary} />
                <Text 
                  style={[
                    styles.navStepLabel, 
                    { color: isActive ? theme.primary : theme.textSecondary },
                    isActive && { fontWeight: '700' }
                  ]}
                >
                  {step.name}
                </Text>
              </TouchableOpacity>
            );
          })}

          {/* Completion summary */}
          <View style={[styles.sidebarAuditSummary, { borderTopColor: theme.cardBorder }]}>
            <View style={styles.sidebarAuditLabelRow}>
              <Sparkles size={14} color={theme.primary} />
              <Text style={[styles.sidebarAuditText, { color: theme.text }]}>Resume Strength</Text>
            </View>
            <Text style={[styles.sidebarAuditScore, { color: theme.primary }]}>{localResume.completionPercentage || 0}%</Text>
          </View>
        </View>

        {/* CENTRAL FORM VIEWPORT */}
        <View style={styles.contentViewport}>
          {/* Step indicator (mobile only) */}
          <View style={styles.mobileStepHeader}>
            <Text style={[styles.mobileStepNumber, { color: theme.textSecondary }]}>
              Step {currentStepIndex + 1} of {STEPS.length}
            </Text>
            <Text style={[styles.mobileStepName, { color: theme.text }]}>
              {activeStep.name}
            </Text>
          </View>

          <ScrollView 
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.formScrollContainer}
          >
            {renderActiveStepForm()}
          </ScrollView>

          {/* Bottom navigation buttons */}
          <View style={[styles.bottomControlBar, { borderTopColor: theme.cardBorder, backgroundColor: theme.card }]}>
            <TouchableOpacity
              onPress={handlePrevStep}
              disabled={currentStepIndex === 0}
              style={[styles.controlBtn, currentStepIndex === 0 && { opacity: 0.3 }]}
            >
              <ChevronLeft size={18} color={theme.text} />
              <Text style={[styles.controlBtnText, { color: theme.text }]}>Back</Text>
            </TouchableOpacity>

            {/* Step bubbles indicator */}
            <View style={styles.stepBubbleRow}>
              {STEPS.map((_, idx) => (
                <View 
                  key={idx} 
                  style={[
                    styles.stepBubble, 
                    { backgroundColor: theme.backgroundSelected },
                    currentStepIndex === idx && { backgroundColor: theme.primary }
                  ]} 
                />
              ))}
            </View>

            <TouchableOpacity
              onPress={handleNextStep}
              style={[styles.controlBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={[styles.controlBtnText, { color: '#fff', fontWeight: '700' }]}>
                {currentStepIndex === STEPS.length - 1 ? 'Preview' : 'Next'}
              </Text>
              <ChevronRight size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  headerTitleWrap: {
    flex: 1,
    maxWidth: 300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleInput: {
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 6,
    outlineStyle: 'none',
  } as any,
  historyGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  historyBtn: {
    padding: 6,
  },
  previewBtnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  previewBtnHeaderText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  layoutBody: {
    flex: 1,
    flexDirection: 'row',
  },
  leftNav: {
    width: 200,
    borderRightWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 10,
    display: isLargeScreen ? 'flex' : 'none',
  },
  leftNavTitle: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 10,
    paddingLeft: 8,
  },
  navStepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 4,
  },
  navStepLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  sidebarAuditSummary: {
    marginTop: 'auto',
    borderTopWidth: 1,
    paddingTop: 16,
    paddingHorizontal: 8,
  },
  sidebarAuditLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  sidebarAuditText: {
    fontSize: 11,
    fontWeight: '600',
  },
  sidebarAuditScore: {
    fontSize: 22,
    fontWeight: '800',
  },
  contentViewport: {
    flex: 1,
    justifyContent: 'space-between',
  },
  mobileStepHeader: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148, 163, 184, 0.1)',
    display: isLargeScreen ? 'none' : 'flex',
  },
  mobileStepNumber: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  mobileStepName: {
    fontSize: 15,
    fontWeight: '800',
  },
  formScrollContainer: {
    padding: 16,
    paddingBottom: 40,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
  formSection: {
    gap: 16,
  },
  formStepTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  formStepSubtitle: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  inputGroup: {
    marginBottom: 4,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  formInput: {
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    outlineStyle: 'none',
  } as any,
  formTextArea: {
    height: 120,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    textAlignVertical: 'top',
    outlineStyle: 'none',
  } as any,
  inputGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  formSubDivider: {
    fontSize: 14,
    fontWeight: '800',
    borderBottomWidth: 1.5,
    paddingBottom: 4,
    marginTop: 12,
  },
  checkboxGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    height: 40,
  },
  tipBox: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
  },
  tipTitle: {
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 2,
  },
  tipDesc: {
    fontSize: 11,
    lineHeight: 15,
  },
  arrayCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
    marginBottom: 12,
  },
  arrayCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  arrayCardTitle: {
    fontSize: 14,
    fontWeight: '800',
    flex: 1,
    marginRight: 10,
  },
  arrayDeleteBtn: {
    padding: 6,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 6,
    ...Platform.select({
      web: { cursor: 'pointer' },
    }),
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  addBtnMini: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingVertical: 6,
    borderRadius: 6,
    marginTop: 6,
    ...Platform.select({
      web: { cursor: 'pointer' },
    }),
  },
  addBtnMiniText: {
    fontSize: 11,
    fontWeight: '700',
  },
  skillRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  skillInput: {
    flex: 2,
    height: 34,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    fontSize: 13,
    outlineStyle: 'none',
  } as any,
  levelGroup: {
    flexDirection: 'row',
    gap: 4,
    flex: 3,
  },
  levelBtn: {
    flex: 1,
    height: 34,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelBtnText: {
    fontSize: 9.5,
    fontWeight: '600',
  },
  skillRowDeleteBtn: {
    padding: 6,
  },
  miniListRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  miniInput: {
    height: 36,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    fontSize: 13,
    outlineStyle: 'none',
  } as any,
  miniDeleteBtn: {
    padding: 6,
  },
  reorderList: {
    gap: 10,
  },
  reorderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
  },
  reorderCardText: {
    fontSize: 13,
    fontWeight: '700',
  },
  reorderButtons: {
    flexDirection: 'row',
    gap: 4,
  },
  reorderBtn: {
    padding: 6,
    borderRadius: 6,
  },
  auditScoreCard: {
    alignItems: 'center',
    padding: 20,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  auditScoreLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  auditScoreVal: {
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 10,
  },
  auditBarBg: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(148, 163, 184, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  auditBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  successText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  alertCard: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  alertMsg: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  alertFixLink: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  bulletItem: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    marginBottom: 8,
    paddingRight: 10,
  },
  bulletPoint: {
    fontSize: 16,
    lineHeight: 18,
  },
  bulletText: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  bottomControlBar: {
    height: 56,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  controlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  controlBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  stepBubbleRow: {
    flexDirection: 'row',
    gap: 4,
  },
  stepBubble: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});

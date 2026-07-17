import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Platform,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/hooks/use-theme';
import { useResumeStore } from '@/store/resumeStore';
import { TEMPLATES } from '@/templates/resumeTemplates';
import { exportResumeAsPdf } from '@/utils/pdfExporter';
import {
  ArrowLeft,
  Download,
  Share2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Layout,
  Check,
  Award,
  BookOpen,
  Briefcase,
  GraduationCap,
  Sparkles,
} from 'lucide-react-native';

const { width: windowWidth } = Dimensions.get('window');
const isLargeScreen = windowWidth >= 1024;

export default function PreviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();

  // Zustand Store
  const { resumes, updateResume, settings } = useResumeStore();
  const resume = resumes.find(r => r.id === id);

  // States
  const [zoomScale, setZoomScale] = useState(isLargeScreen ? 0.9 : 0.65);
  const [exporting, setExporting] = useState(false);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');

  if (!resume) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>Resume not found</Text>
      </View>
    );
  }

  // Handle PDF Export
  const handleExport = async () => {
    setExporting(true);
    try {
      const result = await exportResumeAsPdf(resume, settings.fontSize);
      if (!result.success) {
        if (Platform.OS === 'web') {
          alert(`Export failed: ${result.error}`);
        } else {
          // Fallback warning
        }
      }
    } catch (e: any) {
      console.error(e);
    } finally {
      setExporting(false);
    }
  };

  // Zoom Operations
  const handleZoomIn = () => setZoomScale(prev => Math.min(prev + 0.1, 1.5));
  const handleZoomOut = () => setZoomScale(prev => Math.max(prev - 0.1, 0.4));
  const handleZoomReset = () => setZoomScale(isLargeScreen ? 0.9 : 0.65);

  // Template Switching
  const handleTemplateSwitch = (tmplId: string) => {
    if (id) {
      updateResume(id, { templateId: tmplId });
    }
  };

  // Colors & Styles of current template
  const activeTemplate = TEMPLATES.find(t => t.id === resume.templateId) || TEMPLATES[0];
  const accent = activeTemplate.accentColor;

  // NATIVE RESUME PREVIEW RENDERER
  const renderResumeContent = () => {
    const { personalInfo, socialLinks } = resume;

    // Contact badges
    const contacts = [
      personalInfo.email && `✉ ${personalInfo.email}`,
      personalInfo.phone && `📞 ${personalInfo.phone}`,
      personalInfo.address && `📍 ${personalInfo.address}`,
    ].filter(Boolean);

    const socials = [
      socialLinks.linkedin && `in: ${socialLinks.linkedin}`,
      socialLinks.github && `git: ${socialLinks.github}`,
      socialLinks.portfolio && `web: ${socialLinks.portfolio}`,
    ].filter(Boolean);

    // Section Content Renderer
    const renderSection = (secKey: string) => {
      switch (secKey) {
        case 'workExperience':
          return resume.workExperience.length === 0 ? null : (
            <View key={secKey} style={styles.nativeSecWrap}>
              <Text style={[styles.nativeSecTitle, { color: accent, borderBottomColor: accent }]}>
                Experience
              </Text>
              {resume.workExperience.map(w => (
                <View key={w.id} style={styles.nativeEntry}>
                  <View style={styles.nativeEntryHeader}>
                    <Text style={styles.nativeEntryTitle}>{w.position}</Text>
                    <Text style={styles.nativeEntryDate}>{w.startDate} - {w.isCurrent ? 'Present' : w.endDate}</Text>
                  </View>
                  <View style={styles.nativeEntrySubHeader}>
                    <Text style={styles.nativeEntrySub}>{w.company}</Text>
                    <Text style={styles.nativeEntryLoc}>{w.location}</Text>
                  </View>
                  {w.description ? <Text style={styles.nativeEntryDesc}>{w.description}</Text> : null}
                </View>
              ))}
            </View>
          );

        case 'education':
          return resume.education.length === 0 ? null : (
            <View key={secKey} style={styles.nativeSecWrap}>
              <Text style={[styles.nativeSecTitle, { color: accent, borderBottomColor: accent }]}>
                Education
              </Text>
              {resume.education.map(e => (
                <View key={e.id} style={styles.nativeEntry}>
                  <View style={styles.nativeEntryHeader}>
                    <Text style={styles.nativeEntryTitle}>{e.degree} in {e.fieldOfStudy}</Text>
                    <Text style={styles.nativeEntryDate}>{e.startDate} - {e.isCurrent ? 'Present' : e.endDate}</Text>
                  </View>
                  <Text style={styles.nativeEntrySub}>{e.school}</Text>
                  {e.description ? <Text style={styles.nativeEntryDesc}>{e.description}</Text> : null}
                </View>
              ))}
            </View>
          );

        case 'projects':
          return resume.projects.length === 0 ? null : (
            <View key={secKey} style={styles.nativeSecWrap}>
              <Text style={[styles.nativeSecTitle, { color: accent, borderBottomColor: accent }]}>
                Projects
              </Text>
              {resume.projects.map(p => (
                <View key={p.id} style={styles.nativeEntry}>
                  <View style={styles.nativeEntryHeader}>
                    <Text style={styles.nativeEntryTitle}>{p.name}</Text>
                    <Text style={styles.nativeEntryDate}>{p.startDate}</Text>
                  </View>
                  <Text style={styles.nativeEntrySub}>{p.role} {p.url ? `(${p.url})` : ''}</Text>
                  {p.description ? <Text style={styles.nativeEntryDesc}>{p.description}</Text> : null}
                </View>
              ))}
            </View>
          );

        case 'skills':
          return resume.skills.length === 0 ? null : (
            <View key={secKey} style={styles.nativeSecWrap}>
              <Text style={[styles.nativeSecTitle, { color: accent, borderBottomColor: accent }]}>
                Skills & Tech
              </Text>
              <View style={styles.nativeSkillsContainer}>
                {resume.skills.map(s => (
                  <View key={s.id} style={[styles.nativeSkillBadge, { backgroundColor: accent + '10', borderColor: accent + '30' }]}>
                    <Text style={[styles.nativeSkillText, { color: '#1e293b' }]}>
                      {s.name} <Text style={{ fontSize: 9, color: '#64748b' }}>({s.level})</Text>
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          );

        case 'languages':
          return resume.languages.length === 0 ? null : (
            <View key={secKey} style={styles.nativeSecWrap}>
              <Text style={[styles.nativeSecTitle, { color: accent, borderBottomColor: accent }]}>
                Languages
              </Text>
              <View style={styles.nativeSkillsContainer}>
                {resume.languages.map(l => (
                  <View key={l.id} style={[styles.nativeSkillBadge, { backgroundColor: '#f1f5f9', borderColor: '#e2e8f0' }]}>
                    <Text style={styles.nativeSkillText}>
                      {l.name} <Text style={{ fontSize: 9, color: '#64748b' }}>({l.proficiency})</Text>
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          );

        case 'certifications':
          return resume.certifications.length === 0 ? null : (
            <View key={secKey} style={styles.nativeSecWrap}>
              <Text style={[styles.nativeSecTitle, { color: accent, borderBottomColor: accent }]}>
                Certifications
              </Text>
              {resume.certifications.map(c => (
                <View key={c.id} style={{ marginBottom: 6 }}>
                  <Text style={{ fontWeight: '700', fontSize: 11 }}>{c.name}</Text>
                  <Text style={{ fontSize: 10, color: '#475569' }}>{c.issuer} | {c.date}</Text>
                </View>
              ))}
            </View>
          );

        case 'references':
          return resume.references.length === 0 ? null : (
            <View key={secKey} style={styles.nativeSecWrap}>
              <Text style={[styles.nativeSecTitle, { color: accent, borderBottomColor: accent }]}>
                References
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                {resume.references.map(r => (
                  <View key={r.id} style={{ minWidth: 120 }}>
                    <Text style={{ fontWeight: '700', fontSize: 11 }}>{r.name}</Text>
                    <Text style={{ fontSize: 10, color: '#475569' }}>{r.position}, {r.company}</Text>
                    <Text style={{ fontSize: 9, color: '#64748b' }}>{r.email}</Text>
                  </View>
                ))}
              </View>
            </View>
          );

        default:
          return null;
      }
    };

    // Render Sidebar Template specifically (Modern / Executive / Creative)
    const isSidebarTemplate = resume.templateId === 'modern' || resume.templateId === 'executive';

    if (isSidebarTemplate) {
      return (
        <View style={styles.paperBodySidebar}>
          {/* LEFT COLUMN - Sidebar details */}
          <View style={[styles.paperSidebarCol, { backgroundColor: '#0f172a' }]}>
            <Text style={[styles.paperSbName, { color: '#fff' }]}>{personalInfo.name || 'Your Name'}</Text>
            <Text style={[styles.paperSbTitle, { color: accent }]}>{personalInfo.title || 'Professional Title'}</Text>

            <View style={styles.sbSection}>
              <Text style={styles.sbSectionTitle}>Contact</Text>
              {personalInfo.email ? <Text style={styles.sbItem}>✉ {personalInfo.email}</Text> : null}
              {personalInfo.phone ? <Text style={styles.sbItem}>📞 {personalInfo.phone}</Text> : null}
              {personalInfo.address ? <Text style={styles.sbItem}>📍 {personalInfo.address}</Text> : null}
              {socialLinks.linkedin ? <Text style={styles.sbItem}>in: {socialLinks.linkedin}</Text> : null}
              {socialLinks.github ? <Text style={styles.sbItem}>git: {socialLinks.github}</Text> : null}
            </View>

            {resume.skills.length > 0 && (
              <View style={styles.sbSection}>
                <Text style={styles.sbSectionTitle}>Skills</Text>
                {resume.skills.map(s => (
                  <View key={s.id} style={styles.sbSkillRow}>
                    <Text style={styles.sbSkillName}>{s.name}</Text>
                    <View style={styles.sbSkillDotRow}>
                      <View style={[styles.sbSkillDot, { backgroundColor: accent }]} />
                      {s.level !== 'Beginner' && <View style={[styles.sbSkillDot, { backgroundColor: accent }]} />}
                      {s.level === 'Expert/Lead' && <View style={[styles.sbSkillDot, { backgroundColor: accent }]} />}
                    </View>
                  </View>
                ))}
              </View>
            )}

            {resume.languages.length > 0 && (
              <View style={styles.sbSection}>
                <Text style={styles.sbSectionTitle}>Languages</Text>
                {resume.languages.map(l => (
                  <Text key={l.id} style={styles.sbItem}>{l.name} ({l.proficiency})</Text>
                ))}
              </View>
            )}
          </View>

          {/* RIGHT COLUMN - Core sections */}
          <View style={styles.paperMainCol}>
            {personalInfo.summary ? (
              <View style={{ marginBottom: 12 }}>
                <Text style={[styles.nativeSecTitle, { color: accent, borderBottomColor: accent, marginTop: 0 }]}>Summary</Text>
                <Text style={styles.nativeEntryDesc}>{personalInfo.summary}</Text>
              </View>
            ) : null}

            {resume.sectionOrder
              .filter(sec => sec !== 'skills' && sec !== 'languages')
              .map(sec => renderSection(sec))}
          </View>
        </View>
      );
    }

    // Default Single Column layout rendering
    return (
      <View style={styles.paperBodySingle}>
        {/* Centered Header */}
        <View style={[styles.singleHeader, resume.templateId === 'creative' && { backgroundColor: accent, padding: 15, marginHorizontal: -20, marginTop: -20, marginBottom: 15 }]}>
          <Text style={[styles.singleName, resume.templateId === 'creative' && { color: '#fff' }]}>{personalInfo.name || 'Your Name'}</Text>
          <Text style={[styles.singleTitle, { color: resume.templateId === 'creative' ? 'rgba(255,255,255,0.9)' : accent }]}>
            {personalInfo.title || 'Professional Title'}
          </Text>
          
          <View style={styles.singleContactRow}>
            {contacts.map((c, i) => (
              <Text key={i} style={[styles.singleContactText, resume.templateId === 'creative' && { color: 'rgba(255,255,255,0.8)' }]}>{c}</Text>
            ))}
          </View>

          {socials.length > 0 && (
            <View style={[styles.singleContactRow, { marginTop: 2 }]}>
              {socials.map((s, i) => (
                <Text key={i} style={[styles.singleContactText, resume.templateId === 'creative' && { color: 'rgba(255,255,255,0.8)' }]}>{s}</Text>
              ))}
            </View>
          )}
        </View>

        {personalInfo.summary ? (
          <View style={{ marginBottom: 12 }}>
            <Text style={[styles.nativeSecTitle, { color: accent, borderBottomColor: accent, marginTop: 0 }]}>Summary</Text>
            <Text style={styles.nativeEntryDesc}>{personalInfo.summary}</Text>
          </View>
        ) : null}

        {/* Dynamic sections */}
        {resume.sectionOrder.map(sec => renderSection(sec))}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
      {/* Header bar */}
      <View style={[styles.header, { borderBottomColor: theme.cardBorder, backgroundColor: theme.card }]}>
        <TouchableOpacity onPress={() => router.push(`/builder/${id}`)} style={styles.backBtn}>
          <ArrowLeft size={18} color={theme.text} />
          <Text style={[styles.backBtnText, { color: theme.text }]}>Builder</Text>
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: theme.text }]} numberOfLines={1}>
          Export: {resume.title}
        </Text>

        <TouchableOpacity
          onPress={handleExport}
          disabled={exporting}
          style={[styles.headerExportBtn, { backgroundColor: theme.primary }]}
        >
          {exporting ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              {Platform.OS === 'web' ? <Download size={16} color="#fff" /> : <Share2 size={16} color="#fff" />}
              <Text style={styles.headerExportBtnText}>
                {Platform.OS === 'web' ? 'Download PDF' : 'Share PDF'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Main Container */}
      <View style={styles.mainLayout}>
        {/* LEFT VIEWPORT - LIVE PREVIEW */}
        <View style={styles.previewContainer}>
          {/* Mockup scale panel controls */}
          <View style={[styles.zoomControlBar, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <View style={styles.zoomButtons}>
              <TouchableOpacity onPress={handleZoomOut} style={styles.zoomBtn}>
                <ZoomOut size={16} color={theme.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleZoomReset} style={styles.zoomBtn}>
                <Maximize2 size={14} color={theme.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleZoomIn} style={styles.zoomBtn}>
                <ZoomIn size={16} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>
            
            <Text style={[styles.zoomLabel, { color: theme.textSecondary }]}>
              {Math.round(zoomScale * 100)}% zoom
            </Text>

            {Platform.OS === 'web' && (
              <View style={styles.platformToggle}>
                <TouchableOpacity
                  onPress={() => setPreviewMode('desktop')}
                  style={[styles.platformToggleBtn, previewMode === 'desktop' && { backgroundColor: theme.backgroundElement }]}
                >
                  <Text style={[styles.platformToggleText, { color: theme.text }]}>Desktop</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setPreviewMode('mobile')}
                  style={[styles.platformToggleBtn, previewMode === 'mobile' && { backgroundColor: theme.backgroundElement }]}
                >
                  <Text style={[styles.platformToggleText, { color: theme.text }]}>Mobile</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Scrolling Mock Paper A4 Viewport */}
          <ScrollView
            showsVerticalScrollIndicator={true}
            contentContainerStyle={styles.paperViewportScroll}
          >
            <View
              style={[
                styles.paperA4,
                {
                  transform: [{ scale: zoomScale }],
                  width: previewMode === 'mobile' && Platform.OS === 'web' ? 420 : 595, // 595 is standard A4 width in postscript points
                  minHeight: previewMode === 'mobile' && Platform.OS === 'web' ? 700 : 842, // A4 ratio height
                },
              ]}
            >
              {renderResumeContent()}
            </View>
          </ScrollView>
        </View>

        {/* BOTTOM ACCORDION - Template Picker */}
        <View style={[styles.templatePickerBar, { backgroundColor: theme.card, borderTopColor: theme.cardBorder }]}>
          <Text style={[styles.pickerTitle, { color: theme.text }]}>Select Design Template</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.pickerScroll}
          >
            {TEMPLATES.map(tmpl => {
              const isActive = resume.templateId === tmpl.id;
              return (
                <TouchableOpacity
                  key={tmpl.id}
                  onPress={() => handleTemplateSwitch(tmpl.id)}
                  style={[
                    styles.pickerCard,
                    { backgroundColor: theme.background, borderColor: theme.cardBorder },
                    isActive && { borderColor: tmpl.accentColor, borderWidth: 2 }
                  ]}
                >
                  <View style={[styles.miniA4, { backgroundColor: '#fff' }]}>
                    <View style={[styles.miniHeader, { backgroundColor: tmpl.accentColor }]} />
                    <View style={styles.miniBodyRow}>
                      {tmpl.id === 'modern' || tmpl.id === 'executive' ? (
                        <View style={styles.miniSidebar} />
                      ) : null}
                      <View style={styles.miniLines}>
                        <View style={styles.miniLine} />
                        <View style={styles.miniLine} />
                        <View style={styles.miniLine} />
                      </View>
                    </View>
                  </View>
                  <Text style={[styles.pickerCardName, { color: theme.text }]}>{tmpl.name}</Text>
                  
                  {isActive && (
                    <View style={[styles.activeIndicator, { backgroundColor: tmpl.accentColor }]}>
                      <Check size={10} color="#fff" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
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
  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  headerExportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  headerExportBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  mainLayout: {
    flex: 1,
    justifyContent: 'space-between',
  },
  previewContainer: {
    flex: 1,
    alignItems: 'center',
  },
  zoomControlBar: {
    width: '100%',
    height: 44,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  zoomButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  zoomBtn: {
    padding: 6,
  },
  zoomLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  platformToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(148, 163, 184, 0.1)',
    borderRadius: 8,
    padding: 2,
  },
  platformToggleBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  platformToggleText: {
    fontSize: 11,
    fontWeight: '700',
  },
  paperViewportScroll: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    width: '100%',
  },
  paperA4: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    padding: 20,
    alignSelf: 'center',
    borderRadius: 2,
  },
  templatePickerBar: {
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  pickerTitle: {
    fontSize: 13,
    fontWeight: '800',
    paddingHorizontal: 16,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  pickerScroll: {
    paddingHorizontal: 16,
    gap: 12,
  },
  pickerCard: {
    width: 100,
    padding: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    position: 'relative',
    ...Platform.select({
      web: { cursor: 'pointer' },
    }),
  },
  miniA4: {
    width: 60,
    height: 80,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 4,
    marginBottom: 6,
    overflow: 'hidden',
  },
  miniHeader: {
    height: 8,
    borderRadius: 1,
    marginBottom: 4,
  },
  miniBodyRow: {
    flexDirection: 'row',
    flex: 1,
    gap: 3,
  },
  miniSidebar: {
    width: 15,
    backgroundColor: '#cbd5e1',
    borderRadius: 1,
  },
  miniLines: {
    flex: 1,
    gap: 3,
  },
  miniLine: {
    height: 2,
    backgroundColor: '#e2e8f0',
    borderRadius: 0.5,
  },
  pickerCardName: {
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  activeIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // PREVIEW RENDER STYLES
  paperBodySingle: {
    flex: 1,
  },
  singleHeader: {
    alignItems: 'center',
    marginBottom: 12,
  },
  singleName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  singleTitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  singleContactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
  singleContactText: {
    fontSize: 9,
    color: '#475569',
  },
  nativeSecWrap: {
    marginBottom: 12,
  },
  nativeSecTitle: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    borderBottomWidth: 1.5,
    paddingBottom: 2,
    marginBottom: 8,
    marginTop: 10,
  },
  nativeEntry: {
    marginBottom: 8,
  },
  nativeEntryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nativeEntryTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  nativeEntryDate: {
    fontSize: 9,
    color: '#64748b',
    fontWeight: '600',
  },
  nativeEntrySubHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  nativeEntrySub: {
    fontSize: 10,
    fontWeight: '600',
    color: '#475569',
  },
  nativeEntryLoc: {
    fontSize: 9,
    color: '#64748b',
  },
  nativeEntryDesc: {
    fontSize: 9.5,
    color: '#334155',
    lineHeight: 13,
    marginTop: 3,
  },
  nativeSkillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  nativeSkillBadge: {
    paddingVertical: 3,
    paddingHorizontal: 7,
    borderRadius: 4,
    borderWidth: 1,
  },
  nativeSkillText: {
    fontSize: 9,
    fontWeight: '600',
  },

  // SIDEBAR TEMPLATE STYLES
  paperBodySidebar: {
    flexDirection: 'row',
    flex: 1,
    marginHorizontal: -20,
    marginVertical: -20,
  },
  paperSidebarCol: {
    width: '32%',
    padding: 16,
    color: '#fff',
  },
  paperSbName: {
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 18,
  },
  paperSbTitle: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 4,
    marginBottom: 16,
  },
  sbSection: {
    marginBottom: 16,
  },
  sbSectionTitle: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#94a3b8',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    paddingBottom: 2,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  sbItem: {
    color: '#cbd5e1',
    fontSize: 8.5,
    marginBottom: 4,
  },
  sbSkillRow: {
    marginBottom: 5,
  },
  sbSkillName: {
    color: '#f1f5f9',
    fontSize: 8.5,
    fontWeight: '600',
    marginBottom: 2,
  },
  sbSkillDotRow: {
    flexDirection: 'row',
    gap: 3,
  },
  sbSkillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  paperMainCol: {
    width: '68%',
    padding: 16,
  },
});

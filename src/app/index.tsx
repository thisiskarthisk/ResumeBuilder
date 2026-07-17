import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Platform,
  Dimensions,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/use-theme';
import { useResumeStore } from '@/store/resumeStore';
import { TEMPLATES } from '@/templates/resumeTemplates';
import { Resume } from '@/types/resume';
import {
  Plus,
  Search,
  Star,
  Trash2,
  Copy,
  Edit3,
  Settings,
  Layout,
  Sun,
  Moon,
  Upload,
  Download,
  FileText,
  Heart,
  Calendar,
  Layers,
  ChevronRight,
  TrendingUp,
  Sparkles,
} from 'lucide-react-native';

const { width: windowWidth } = Dimensions.get('window');
const isLargeScreen = windowWidth >= 768;

export default function DashboardScreen() {
  const router = useRouter();
  const theme = useTheme();
  
  // Zustand Store
  const {
    resumes,
    createResume,
    deleteResume,
    duplicateResume,
    renameResume,
    toggleFavorite,
    settings,
    setTheme,
    setFontSize,
    exportAllData,
    restoreAllData,
  } = useResumeStore();

  // Local navigation tab: 'dashboard' | 'templates' | 'settings'
  const [activeTab, setActiveTab] = useState<'dashboard' | 'templates' | 'settings'>('dashboard');
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'name'>('date');
  const [filterFavorites, setFilterFavorites] = useState(false);
  
  // Modal states
  const [renameModalVisible, setRenameModalVisible] = useState(false);
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [restoreModalVisible, setRestoreModalVisible] = useState(false);
  const [backupJsonString, setBackupJsonString] = useState('');

  // Handle resume click
  const handleOpenBuilder = (id: string) => {
    router.push(`/builder/${id}`);
  };

  // Handle PDF preview click
  const handleOpenPreview = (id: string) => {
    router.push(`/preview/${id}`);
  };

  // Handle Quick Create
  const handleCreateNew = (templateId = 'modern') => {
    const title = `Resume - ${TEMPLATES.find(t => t.id === templateId)?.name || 'Untitled'}`;
    const id = createResume(title, templateId, false);
    handleOpenBuilder(id);
  };

  // Handle Create Sample Resume
  const handleCreateSample = () => {
    const id = createResume('Sample Resume - Alex Carter', 'modern', true);
    handleOpenBuilder(id);
  };

  // Trigger Rename Modal
  const openRenameModal = (resume: Resume) => {
    setSelectedResume(resume);
    setNewTitle(resume.title);
    setRenameModalVisible(true);
  };

  const handleRename = () => {
    if (selectedResume && newTitle.trim()) {
      renameResume(selectedResume.id, newTitle.trim());
      setRenameModalVisible(false);
      setSelectedResume(null);
    }
  };

  // Trigger Duplicate Action
  const handleDuplicate = (id: string) => {
    const newId = duplicateResume(id);
    if (newId) {
      if (Platform.OS === 'web') {
        alert('Resume duplicated successfully!');
      } else {
        Alert.alert('Success', 'Resume duplicated successfully!');
      }
    }
  };

  // Trigger Delete Action
  const handleDelete = (id: string, title: string) => {
    const performDelete = () => {
      deleteResume(id);
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
        performDelete();
      }
    } else {
      Alert.alert(
        'Delete Resume',
        `Are you sure you want to delete "${title}"? This cannot be undone.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: performDelete },
        ]
      );
    }
  };

  // Backup & Restore
  const handleExportData = async () => {
    const data = exportAllData();
    if (Platform.OS === 'web') {
      // Direct file download on web
      const element = document.createElement('a');
      const file = new Blob([data], { type: 'application/json' });
      element.href = URL.createObjectURL(file);
      element.download = `resume_builder_backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    } else {
      // Clipboard copy / Share on mobile
      try {
        await Share.share({
          message: data,
          title: 'Resume Builder Data Backup',
        });
      } catch (e: any) {
        Alert.alert('Export Failed', e.message);
      }
    }
  };

  const handleImportData = () => {
    if (!backupJsonString.trim()) return;
    const success = restoreAllData(backupJsonString.trim());
    if (success) {
      setRestoreModalVisible(false);
      setBackupJsonString('');
      if (Platform.OS === 'web') {
        alert('All data restored successfully!');
      } else {
        Alert.alert('Success', 'All data restored successfully!');
      }
    } else {
      if (Platform.OS === 'web') {
        alert('Invalid backup data. Please check and try again.');
      } else {
        Alert.alert('Error', 'Invalid backup data. Please check and try again.');
      }
    }
  };

  // Filter & Sort resumes
  const filteredResumes = resumes
    .filter(r => {
      const matchQuery =
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.personalInfo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.personalInfo.title.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchFav = filterFavorites ? r.isFavorite : true;
      return matchQuery && matchFav;
    })
    .sort((a, b) => {
      if (sortBy === 'name') {
        return a.title.localeCompare(b.title);
      } else {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
    });

  // Recently edited resumes (max 3)
  const recentResumes = [...resumes]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 3);

  // Render Functions
  const renderDashboard = () => {
    return (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Hero Welcome banner */}
        <View style={[styles.heroBanner, { backgroundColor: theme.primaryLight }]}>
          <View style={styles.heroTextContainer}>
            <View style={styles.tagLine}>
              <Sparkles size={16} color={theme.primary} />
              <Text style={[styles.tagText, { color: theme.primary }]}>AI-Powered Resume Architect</Text>
            </View>
            <Text style={[styles.heroTitle, { color: theme.text }]}>Create a Job-Winning Resume in Minutes</Text>
            <Text style={[styles.heroSubtitle, { color: theme.textSecondary }]}>
              Choose a design, enter your achievements, and download a professional ATS-friendly PDF. Works fully offline!
            </Text>
            
            <View style={styles.heroActions}>
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
                onPress={() => handleCreateNew('modern')}
              >
                <Plus size={20} color="#fff" />
                <Text style={styles.primaryBtnText}>Create Resume</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.outlineBtn, { borderColor: theme.primary }]}
                onPress={handleCreateSample}
              >
                <Text style={[styles.outlineBtnText, { color: theme.primary }]}>Load Sample Resume</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Quick actions row */}
        {resumes.length > 0 && (
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Quick Actions</Text>
            <View style={styles.quickActionsGrid}>
              <TouchableOpacity
                style={[styles.quickCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
                onPress={() => handleCreateNew('ats')}
              >
                <View style={[styles.quickIconCircle, { backgroundColor: theme.successLight }]}>
                  <FileText size={18} color={theme.success} />
                </View>
                <Text style={[styles.quickCardTitle, { color: theme.text }]}>Build ATS Resume</Text>
                <Text style={[styles.quickCardSub, { color: theme.textSecondary }]}>Pass screenings</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.quickCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
                onPress={() => setActiveTab('templates')}
              >
                <View style={[styles.quickIconCircle, { backgroundColor: theme.primaryLight }]}>
                  <Layout size={18} color={theme.primary} />
                </View>
                <Text style={[styles.quickCardTitle, { color: theme.text }]}>Browse Templates</Text>
                <Text style={[styles.quickCardSub, { color: theme.textSecondary }]}>8 premium designs</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Main Resumes Section */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              {filterFavorites ? 'Favorite Resumes' : 'My Resumes'} ({filteredResumes.length})
            </Text>
            
            {resumes.length > 0 && (
              <TouchableOpacity
                onPress={() => setFilterFavorites(!filterFavorites)}
                style={[
                  styles.filterToggle,
                  filterFavorites && { backgroundColor: theme.primaryLight, borderColor: theme.primary }
                ]}
              >
                <Heart size={14} color={filterFavorites ? theme.primary : theme.textSecondary} fill={filterFavorites ? theme.primary : 'none'} />
                <Text style={[styles.filterToggleText, { color: filterFavorites ? theme.primary : theme.textSecondary }]}>
                  Favorites
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Search and Sort row */}
          {resumes.length > 0 && (
            <View style={styles.searchSortContainer}>
              <View style={[styles.searchBar, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                <Search size={18} color={theme.textMuted} />
                <TextInput
                  placeholder="Search resumes..."
                  placeholderTextColor={theme.textMuted}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  style={[styles.searchInput, { color: theme.text }]}
                />
              </View>

              <View style={styles.sortButtonGroup}>
                <TouchableOpacity
                  onPress={() => setSortBy('date')}
                  style={[
                    styles.sortBtn,
                    sortBy === 'date' && { backgroundColor: theme.backgroundElement }
                  ]}
                >
                  <Calendar size={14} color={sortBy === 'date' ? theme.primary : theme.textSecondary} />
                  <Text style={[styles.sortBtnText, { color: sortBy === 'date' ? theme.primary : theme.textSecondary }]}>Date</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  onPress={() => setSortBy('name')}
                  style={[
                    styles.sortBtn,
                    sortBy === 'name' && { backgroundColor: theme.backgroundElement }
                  ]}
                >
                  <Text style={[styles.sortBtnText, { color: sortBy === 'name' ? theme.primary : theme.textSecondary }]}>A-Z</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Resumes List */}
          {filteredResumes.length === 0 ? (
            <View style={[styles.emptyContainer, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <FileText size={48} color={theme.textMuted} />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>No Resumes Found</Text>
              <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
                {searchQuery || filterFavorites 
                  ? 'No resumes match your filters. Try clearing search queries.' 
                  : 'Get started by creating your very first professional resume!'}
              </Text>
              {!searchQuery && !filterFavorites && (
                <TouchableOpacity
                  style={[styles.primaryBtn, { backgroundColor: theme.primary, marginTop: 16 }]}
                  onPress={() => handleCreateNew('modern')}
                >
                  <Plus size={20} color="#fff" />
                  <Text style={styles.primaryBtnText}>Create Resume</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View style={styles.resumesListGrid}>
              {filteredResumes.map(resume => (
                <View key={resume.id} style={[styles.resumeCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                  <TouchableOpacity 
                    style={styles.resumeCardTapZone} 
                    onPress={() => handleOpenBuilder(resume.id)}
                  >
                    <View style={styles.resumeCardHeader}>
                      <View style={styles.resumeIconWrap}>
                        <FileText size={20} color={theme.primary} />
                      </View>
                      
                      <View style={styles.resumeTitleWrap}>
                        <Text style={[styles.resumeTitle, { color: theme.text }]} numberOfLines={1}>
                          {resume.title}
                        </Text>
                        <Text style={[styles.resumeDate, { color: theme.textSecondary }]}>
                          Edited: {new Date(resume.updatedAt).toLocaleDateString()}
                        </Text>
                      </View>

                      <TouchableOpacity 
                        onPress={() => toggleFavorite(resume.id)} 
                        style={styles.cardFavBtn}
                      >
                        <Star 
                          size={18} 
                          color={resume.isFavorite ? '#fbbf24' : theme.textMuted} 
                          fill={resume.isFavorite ? '#fbbf24' : 'none'} 
                        />
                      </TouchableOpacity>
                    </View>

                    {/* Progress score */}
                    <View style={styles.progressRow}>
                      <View style={styles.progressBarBg}>
                        <View 
                          style={[
                            styles.progressBarFill, 
                            { 
                              width: `${resume.completionPercentage || 0}%`, 
                              backgroundColor: (resume.completionPercentage || 0) > 75 
                                ? theme.success 
                                : (resume.completionPercentage || 0) > 40 
                                ? theme.warning 
                                : theme.error 
                            }
                          ]} 
                        />
                      </View>
                      <Text style={[styles.progressText, { color: theme.textSecondary }]}>
                        {resume.completionPercentage || 0}% complete
                      </Text>
                    </View>

                    {/* Details tags */}
                    <View style={styles.tagRow}>
                      <View style={[styles.tagBadge, { backgroundColor: theme.backgroundElement }]}>
                        <Text style={[styles.tagBadgeText, { color: theme.textSecondary }]}>
                          {TEMPLATES.find(t => t.id === resume.templateId)?.name || 'Modern'}
                        </Text>
                      </View>
                      {resume.personalInfo.name && (
                        <View style={[styles.tagBadge, { backgroundColor: theme.backgroundElement }]}>
                          <Text style={[styles.tagBadgeText, { color: theme.textSecondary }]} numberOfLines={1}>
                            {resume.personalInfo.name}
                          </Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>

                  {/* Actions line */}
                  <View style={[styles.cardDivider, { borderTopColor: theme.backgroundElement }]} />
                  <View style={styles.cardActionsRow}>
                    <TouchableOpacity 
                      style={styles.cardActionBtn} 
                      onPress={() => openRenameModal(resume)}
                    >
                      <Edit3 size={15} color={theme.textSecondary} />
                      <Text style={[styles.cardActionBtnText, { color: theme.textSecondary }]}>Rename</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={styles.cardActionBtn} 
                      onPress={() => handleDuplicate(resume.id)}
                    >
                      <Copy size={15} color={theme.textSecondary} />
                      <Text style={[styles.cardActionBtnText, { color: theme.textSecondary }]}>Duplicate</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={styles.cardActionBtn} 
                      onPress={() => handleOpenPreview(resume.id)}
                    >
                      <Layers size={15} color={theme.primary} />
                      <Text style={[styles.cardActionBtnText, { color: theme.primary }]}>Export</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={styles.cardActionBtn} 
                      onPress={() => handleDelete(resume.id, resume.title)}
                    >
                      <Trash2 size={15} color={theme.error} />
                      <Text style={[styles.cardActionBtnText, { color: theme.error }]}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    );
  };

  const renderTemplates = () => {
    return (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.templatesHeader}>
          <Text style={[styles.templatesMainTitle, { color: theme.text }]}>Resume Template Gallery</Text>
          <Text style={[styles.templatesSubTitle, { color: theme.textSecondary }]}>
            Pick a template that matches your career level. You can swap templates anytime inside the editor without losing your data.
          </Text>
        </View>

        <View style={styles.templatesGrid}>
          {TEMPLATES.map(tmpl => (
            <View key={tmpl.id} style={[styles.templateCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              {/* Template design representation */}
              <View style={[styles.templatePreviewBox, { backgroundColor: tmpl.accentColor + '10' }]}>
                {/* Visual Representation */}
                <View style={styles.visualA4}>
                  <View style={[styles.visualHeader, { backgroundColor: tmpl.accentColor }]} />
                  <View style={styles.visualContentRow}>
                    {tmpl.id === 'modern' || tmpl.id === 'executive' || tmpl.id === 'creative' ? (
                      <View style={[styles.visualSidebar, { borderRightColor: tmpl.accentColor + '20' }]}>
                        <View style={[styles.visualDot, { backgroundColor: tmpl.accentColor }]} />
                        <View style={[styles.visualMiniLine, { width: 30 }]} />
                        <View style={[styles.visualMiniLine, { width: 25 }]} />
                      </View>
                    ) : null}
                    <View style={styles.visualMainCol}>
                      <View style={[styles.visualLine, { width: '80%', height: 4 }]} />
                      <View style={[styles.visualLine, { width: '50%', height: 3 }]} />
                      <View style={[styles.visualLine, { width: '90%', height: 2 }]} />
                      <View style={[styles.visualLine, { width: '85%', height: 2 }]} />
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.templateCardDetails}>
                <View style={styles.tmplBadgeRow}>
                  <Text style={[styles.tmplCategory, { color: tmpl.accentColor }]}>{tmpl.category}</Text>
                  <View style={[styles.tmplAccentDot, { backgroundColor: tmpl.accentColor }]} />
                </View>
                <Text style={[styles.tmplName, { color: theme.text }]}>{tmpl.name}</Text>
                <Text style={[styles.tmplDesc, { color: theme.textSecondary }]}>{tmpl.description}</Text>
                
                <TouchableOpacity
                  style={[styles.tmplSelectBtn, { backgroundColor: tmpl.accentColor }]}
                  onPress={() => handleCreateNew(tmpl.id)}
                >
                  <Text style={styles.tmplSelectBtnText}>Use Template</Text>
                  <ChevronRight size={16} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    );
  };

  const renderSettings = () => {
    const isDarkTheme = settings.theme === 'dark';

    return (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.templatesHeader}>
          <Text style={[styles.templatesMainTitle, { color: theme.text }]}>Settings & Data Control</Text>
          <Text style={[styles.templatesSubTitle, { color: theme.textSecondary }]}>
            Customize your app theme, font scaling, and import or export data backups.
          </Text>
        </View>

        {/* Theme Settings card */}
        <View style={[styles.settingCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Text style={[styles.settingCardHeader, { color: theme.text }]}>Appearance Mode</Text>
          <Text style={[styles.settingCardSub, { color: theme.textSecondary }]}>Choose your active colorscheme.</Text>
          
          <View style={styles.themeOptionsGrid}>
            <TouchableOpacity
              onPress={() => setTheme('light')}
              style={[
                styles.themeBtn,
                { backgroundColor: theme.background, borderColor: theme.cardBorder },
                settings.theme === 'light' && { borderColor: theme.primary, borderWidth: 2 }
              ]}
            >
              <Sun size={20} color={theme.primary} />
              <Text style={[styles.themeBtnText, { color: theme.text }]}>Light Mode</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setTheme('dark')}
              style={[
                styles.themeBtn,
                { backgroundColor: theme.background, borderColor: theme.cardBorder },
                settings.theme === 'dark' && { borderColor: theme.primary, borderWidth: 2 }
              ]}
            >
              <Moon size={20} color={theme.secondary} />
              <Text style={[styles.themeBtnText, { color: theme.text }]}>Dark Mode</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setTheme('system')}
              style={[
                styles.themeBtn,
                { backgroundColor: theme.background, borderColor: theme.cardBorder },
                settings.theme === 'system' && { borderColor: theme.primary, borderWidth: 2 }
              ]}
            >
              <Settings size={20} color={theme.textSecondary} />
              <Text style={[styles.themeBtnText, { color: theme.text }]}>System Sync</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Font size card */}
        <View style={[styles.settingCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Text style={[styles.settingCardHeader, { color: theme.text }]}>PDF Typography Size</Text>
          <Text style={[styles.settingCardSub, { color: theme.textSecondary }]}>Adjust base text size for PDF generation.</Text>
          
          <View style={styles.fontSizeBar}>
            {(['small', 'medium', 'large'] as const).map(sz => (
              <TouchableOpacity
                key={sz}
                onPress={() => setFontSize(sz)}
                style={[
                  styles.fontSizeBtn,
                  { backgroundColor: theme.background },
                  settings.fontSize === sz && { backgroundColor: theme.primaryLight }
                ]}
              >
                <Text
                  style={[
                    styles.fontSizeText,
                    { color: theme.textSecondary },
                    settings.fontSize === sz && { color: theme.primary, fontWeight: '700' }
                  ]}
                >
                  {sz.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Data Backup Card */}
        <View style={[styles.settingCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Text style={[styles.settingCardHeader, { color: theme.text }]}>Backup & Sync (Offline)</Text>
          <Text style={[styles.settingCardSub, { color: theme.textSecondary }]}>
            Export your resumes as a JSON backup file to move them to another browser/phone, or restore from a backup.
          </Text>

          <View style={styles.backupActions}>
            <TouchableOpacity
              style={[styles.primaryBtn, { backgroundColor: theme.primary, flex: 1 }]}
              onPress={handleExportData}
            >
              <Download size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>
                {Platform.OS === 'web' ? 'Download Backup' : 'Share Backup File'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.outlineBtn, { borderColor: theme.primary, flex: 1 }]}
              onPress={() => setRestoreModalVisible(true)}
            >
              <Upload size={18} color={theme.primary} />
              <Text style={[styles.outlineBtnText, { color: theme.primary }]}>Import Backup</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* App Info Footer */}
        <View style={styles.appInfoContainer}>
          <Text style={[styles.infoTitle, { color: theme.textMuted }]}>PRO RESUME BUILDER</Text>
          <Text style={[styles.infoSub, { color: theme.textMuted }]}>Version 1.0.0 (Expo + TypeScript)</Text>
          <Text style={[styles.infoSub, { color: theme.textMuted }]}>100% Offline Secure - No Account Required</Text>
        </View>
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
      {/* Top Header */}
      <View style={[styles.headerContainer, { borderBottomColor: theme.cardBorder }]}>
        <View style={styles.logoRow}>
          <View style={[styles.logoIconBg, { backgroundColor: theme.primary }]}>
            <FileText size={18} color="#fff" />
          </View>
          <Text style={[styles.logoText, { color: theme.text }]}>Resume<Text style={{ color: theme.primary }}>Builder</Text></Text>
        </View>
        
        <View style={styles.headerRightActions}>
          {activeTab !== 'settings' && (
            <TouchableOpacity
              onPress={() => handleCreateNew('modern')}
              style={[styles.headerCreateBtn, { backgroundColor: theme.primary }]}
            >
              <Plus size={16} color="#fff" />
              <Text style={styles.headerCreateBtnText}>Create New</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Main Viewport Content */}
      <View style={styles.viewport}>
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'templates' && renderTemplates()}
        {activeTab === 'settings' && renderSettings()}
      </View>

      {/* Bottom Custom Navigation Tabs */}
      <View style={[styles.bottomTabs, { backgroundColor: theme.card, borderTopColor: theme.cardBorder }]}>
        <TouchableOpacity
          onPress={() => setActiveTab('dashboard')}
          style={[styles.tabItem, activeTab === 'dashboard' && styles.tabItemActive]}
        >
          <FileText size={20} color={activeTab === 'dashboard' ? theme.primary : theme.textSecondary} />
          <Text style={[styles.tabLabel, { color: activeTab === 'dashboard' ? theme.primary : theme.textSecondary }]}>
            Resumes
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('templates')}
          style={[styles.tabItem, activeTab === 'templates' && styles.tabItemActive]}
        >
          <Layout size={20} color={activeTab === 'templates' ? theme.primary : theme.textSecondary} />
          <Text style={[styles.tabLabel, { color: activeTab === 'templates' ? theme.primary : theme.textSecondary }]}>
            Templates
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('settings')}
          style={[styles.tabItem, activeTab === 'settings' && styles.tabItemActive]}
        >
          <Settings size={20} color={activeTab === 'settings' ? theme.primary : theme.textSecondary} />
          <Text style={[styles.tabLabel, { color: activeTab === 'settings' ? theme.primary : theme.textSecondary }]}>
            Settings
          </Text>
        </TouchableOpacity>
      </View>

      {/* MODAL 1: Rename Resume */}
      <Modal
        visible={renameModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setRenameModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Rename Resume</Text>
            <Text style={[styles.modalSub, { color: theme.textSecondary }]}>Enter a new title for this resume.</Text>
            
            <TextInput
              value={newTitle}
              onChangeText={setNewTitle}
              style={[styles.modalInput, { color: theme.text, borderColor: theme.cardBorder }]}
              autoFocus
              placeholder="e.g. Senior Frontend Resume"
              placeholderTextColor={theme.textMuted}
            />

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={[styles.modalCancelBtn, { backgroundColor: theme.backgroundElement }]}
                onPress={() => setRenameModalVisible(false)}
              >
                <Text style={[styles.modalCancelText, { color: theme.text }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalConfirmBtn, { backgroundColor: theme.primary }]}
                onPress={handleRename}
              >
                <Text style={styles.modalConfirmText}>Rename</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL 2: Restore Data backup */}
      <Modal
        visible={restoreModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setRestoreModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.card, borderColor: theme.cardBorder, width: '90%', maxWidth: 450 }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Import Resume Backup</Text>
            <Text style={[styles.modalSub, { color: theme.textSecondary }]}>
              Paste the exported JSON data string below to restore all your profiles and settings. Warning: this replaces current offline data.
            </Text>
            
            <TextInput
              multiline
              numberOfLines={6}
              value={backupJsonString}
              onChangeText={setBackupJsonString}
              style={[styles.modalTextArea, { color: theme.text, borderColor: theme.cardBorder }]}
              placeholder="Paste JSON code here..."
              placeholderTextColor={theme.textMuted}
            />

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={[styles.modalCancelBtn, { backgroundColor: theme.backgroundElement }]}
                onPress={() => setRestoreModalVisible(false)}
              >
                <Text style={[styles.modalCancelText, { color: theme.text }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalConfirmBtn, { backgroundColor: theme.primary }]}
                onPress={handleImportData}
              >
                <Text style={styles.modalConfirmText}>Import</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoIconBg: {
    padding: 6,
    borderRadius: 8,
  },
  logoText: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerCreateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  headerCreateBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  viewport: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    maxWidth: isLargeScreen ? 1200 : '100%',
    alignSelf: 'center',
    width: '100%',
  },
  heroBanner: {
    padding: 24,
    borderRadius: 16,
    marginBottom: 24,
  },
  heroTextContainer: {
    maxWidth: 600,
  },
  tagLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 32,
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  heroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    ...Platform.select({
      web: { cursor: 'pointer' },
    }),
  },
  primaryBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    ...Platform.select({
      web: { cursor: 'pointer' },
    }),
  },
  outlineBtnText: {
    fontWeight: '700',
    fontSize: 14,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  filterToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  filterToggleText: {
    fontSize: 12,
    fontWeight: '700',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  quickCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    ...Platform.select({
      web: { cursor: 'pointer' },
    }),
  },
  quickIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  quickCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  quickCardSub: {
    fontSize: 11,
  },
  searchSortContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  searchBar: {
    flex: 1,
    minWidth: 200,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
    outlineStyle: 'none',
  } as any,
  sortButtonGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 10,
  },
  sortBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    maxWidth: 320,
    lineHeight: 18,
  },
  resumesListGrid: {
    gap: 16,
  },
  resumeCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  resumeCardTapZone: {
    padding: 16,
  },
  resumeCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  resumeIconWrap: {
    padding: 10,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderRadius: 10,
  },
  resumeTitleWrap: {
    flex: 1,
  },
  resumeTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  resumeDate: {
    fontSize: 11,
  },
  cardFavBtn: {
    padding: 6,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  progressBarBg: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(148, 163, 184, 0.2)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 11,
    fontWeight: '700',
  },
  tagRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tagBadge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
    maxWidth: 150,
  },
  tagBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  cardDivider: {
    borderTopWidth: 1,
  },
  cardActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 8,
  },
  cardActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  cardActionBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  bottomTabs: {
    height: 58,
    flexDirection: 'row',
    borderTopWidth: 1,
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 10 : 0,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    flex: 1,
  },
  tabItemActive: {
    opacity: 1,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 4,
  },
  templatesHeader: {
    marginBottom: 20,
    marginTop: 10,
  },
  templatesMainTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  templatesSubTitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  templatesGrid: {
    gap: 20,
    flexDirection: isLargeScreen ? 'row' : 'column',
    flexWrap: isLargeScreen ? 'wrap' : 'nowrap',
  },
  templateCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    flexWidth: isLargeScreen ? '48%' : '100%',
    width: isLargeScreen ? 'calc(50% - 10px)' : '100%',
  } as any,
  templatePreviewBox: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  visualA4: {
    width: 110,
    height: 150,
    backgroundColor: '#fff',
    borderRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    padding: 8,
    overflow: 'hidden',
  },
  visualHeader: {
    height: 15,
    borderRadius: 2,
    marginBottom: 8,
  },
  visualContentRow: {
    flexDirection: 'row',
    flex: 1,
    gap: 6,
  },
  visualSidebar: {
    width: 25,
    borderRightWidth: 1,
    paddingRight: 4,
    gap: 4,
  },
  visualDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  visualMiniLine: {
    height: 2,
    backgroundColor: '#cbd5e1',
    borderRadius: 1,
  },
  visualMainCol: {
    flex: 1,
    gap: 4,
  },
  visualLine: {
    backgroundColor: '#cbd5e1',
    borderRadius: 1,
  },
  templateCardDetails: {
    padding: 16,
  },
  tmplBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  tmplCategory: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tmplAccentDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  tmplName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  tmplDesc: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 16,
  },
  tmplSelectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
    borderRadius: 8,
  },
  tmplSelectBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  settingCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  settingCardHeader: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 2,
  },
  settingCardSub: {
    fontSize: 12,
    marginBottom: 14,
  },
  themeOptionsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  themeBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    ...Platform.select({
      web: { cursor: 'pointer' },
    }),
  },
  themeBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  fontSizeBar: {
    flexDirection: 'row',
    gap: 8,
  },
  fontSizeBtn: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontSizeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  backupActions: {
    flexDirection: 'row',
    gap: 12,
  },
  appInfoContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  infoTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 4,
  },
  infoSub: {
    fontSize: 10,
    marginBottom: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  modalSub: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 16,
  },
  modalInput: {
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    marginBottom: 16,
    outlineStyle: 'none',
  } as any,
  modalTextArea: {
    height: 120,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 12,
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'monospace',
    textAlignVertical: 'top',
    marginBottom: 16,
    outlineStyle: 'none',
  } as any,
  modalActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modalCancelBtn: {
    flex: 1,
    height: 38,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    fontSize: 13,
    fontWeight: '700',
  },
  modalConfirmBtn: {
    flex: 1,
    height: 38,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
});

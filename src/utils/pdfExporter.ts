import { Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Resume } from '../types/resume';
import { generateResumeHtml } from '../templates/resumeTemplates';

export const exportResumeAsPdf = async (
  resume: Resume,
  fontSizeSetting: 'small' | 'medium' | 'large' = 'medium'
): Promise<{ success: boolean; error?: string; uri?: string }> => {
  try {
    const htmlContent = generateResumeHtml(resume, fontSizeSetting);

    if (Platform.OS === 'web') {
      // On web, print directly in browser (users can print to paper or save as PDF via system dialog)
      await Print.printAsync({
        html: htmlContent,
      });
      return { success: true };
    } else {
      // On Android/iOS, print to file first
      const { uri } = await Print.printToFileAsync({
        html: htmlContent,
      });

      // Check if sharing is available
      const isSharingAvailable = await Sharing.isAvailableAsync();
      if (isSharingAvailable) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: `Share ${resume.title}`,
          UTI: 'com.adobe.pdf',
        });
        return { success: true, uri };
      } else {
        return { success: false, error: 'Sharing is not available on this device', uri };
      }
    }
  } catch (error: any) {
    console.error('Failed to generate PDF:', error);
    return { success: false, error: error?.message || 'Unknown error occurred during PDF generation' };
  }
};

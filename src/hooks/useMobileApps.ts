
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface MobileApp {
  id: string;
  app_name: string;
  platform: 'android' | 'ios';
  version: string;
  file_path: string;
  file_size?: number;
  download_count: number;
  is_active: boolean;
}

export const useMobileApps = () => {
  const [apps, setApps] = useState<MobileApp[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMobileApps();
  }, []);

  const fetchMobileApps = async () => {
    try {
      const { data, error } = await supabase
        .from('mobile_apps')
        .select('*')
        .eq('is_active', true)
        .order('platform');

      if (error) throw error;
      
      // Type cast the data to ensure platform is properly typed
      const typedApps = (data || []).map(app => ({
        ...app,
        platform: app.platform as 'android' | 'ios'
      }));
      
      setApps(typedApps);
    } catch (error) {
      console.error('Error fetching mobile apps:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadApp = async (app: MobileApp) => {
    try {
      console.log('Attempting to download app:', app);
      
      // Get download URL from storage
      const { data } = supabase.storage
        .from('mobile-apps')
        .getPublicUrl(app.file_path);

      console.log('Generated download URL:', data.publicUrl);

      // Check if file exists by attempting to fetch it
      const response = await fetch(data.publicUrl, { method: 'HEAD' });
      if (!response.ok) {
        console.error('File not found in storage:', app.file_path);
        return { success: false, error: 'File not found in storage. Please ensure the file is uploaded to the mobile-apps bucket.' };
      }

      // Track download if user is authenticated
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('app_downloads').insert({
          user_id: user.id,
          app_id: app.id,
          download_url: data.publicUrl,
          user_agent: navigator.userAgent,
        });

        // Increment download count
        await supabase.rpc('increment_download_count', { app_id: app.id });
      }

      // Create download link
      const link = document.createElement('a');
      link.href = data.publicUrl;
      link.download = `${app.app_name}-${app.platform}-${app.version}.${app.platform === 'android' ? 'apk' : 'ipa'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      return { success: true };
    } catch (error) {
      console.error('Error downloading app:', error);
      return { success: false, error };
    }
  };

  const openApp = (platform: 'android' | 'ios') => {
    // Deep link URLs for installed apps
    const deepLinks = {
      android: 'intent://vdex#Intent;scheme=vdex;package=com.vdex.app;end',
      ios: 'vdex://'
    };

    // Try to open the app
    window.location.href = deepLinks[platform];

    // Fallback to app store if app is not installed
    setTimeout(() => {
      const storeLinks = {
        android: 'https://play.google.com/store/apps/details?id=com.vdex.app',
        ios: 'https://apps.apple.com/app/vdex/id123456789'
      };
      window.open(storeLinks[platform], '_blank');
    }, 2500);
  };

  return {
    apps,
    loading,
    downloadApp,
    openApp,
    refetch: fetchMobileApps
  };
};

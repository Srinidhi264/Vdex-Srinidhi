
-- Create table for storing mobile app files
CREATE TABLE public.mobile_apps (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  app_name text NOT NULL,
  platform text NOT NULL CHECK (platform IN ('android', 'ios')),
  version text NOT NULL,
  file_path text NOT NULL,
  file_size bigint,
  download_count integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create table for tracking app downloads
CREATE TABLE public.app_downloads (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  app_id uuid REFERENCES public.mobile_apps(id) ON DELETE CASCADE,
  download_url text,
  downloaded_at timestamp with time zone DEFAULT now(),
  user_agent text,
  ip_address inet
);

-- Enable RLS on both tables
ALTER TABLE public.mobile_apps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_downloads ENABLE ROW LEVEL SECURITY;

-- Policy for mobile_apps (public read access)
CREATE POLICY "Anyone can view active mobile apps" ON public.mobile_apps
  FOR SELECT USING (is_active = true);

-- Policy for app_downloads (users can only see their own downloads)
CREATE POLICY "Users can view their own downloads" ON public.app_downloads
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own downloads" ON public.app_downloads
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create storage bucket for mobile app files
INSERT INTO storage.buckets (id, name, public) 
VALUES ('mobile-apps', 'mobile-apps', true);

-- Storage policy for mobile app files (public read access)
CREATE POLICY "Public read access for mobile apps" ON storage.objects
  FOR SELECT USING (bucket_id = 'mobile-apps');

-- Function to increment download count
CREATE OR REPLACE FUNCTION increment_download_count(app_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE public.mobile_apps 
  SET download_count = download_count + 1,
      updated_at = now()
  WHERE id = app_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Insert sample mobile app records
INSERT INTO public.mobile_apps (app_name, platform, version, file_path) VALUES
('V-DEX Mobile', 'android', '1.0.0', 'v-dex-android-v1.0.0.apk'),
('V-DEX Mobile', 'ios', '1.0.0', 'v-dex-ios-v1.0.0.ipa');

-- Simple KYC Fix Script
-- Run this in your Supabase SQL Editor

-- 1. Create KYC table with unique constraint
CREATE TABLE IF NOT EXISTS public.kyc (
  id uuid PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name varchar(100),
  middle_name varchar(100),
  last_name varchar(100),
  date_of_birth date,
  address text,
  city varchar(100),
  state varchar(100),
  postal_code varchar(20),
  country varchar(100),
  phone varchar(50),
  email varchar(255),
  document_type varchar(50),
  government_id_url text,
  back_document_url text,
  selfie_url text,
  status text NOT NULL DEFAULT 'pending',
  submitted_at timestamptz,
  review_date timestamptz,
  reviewer_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT kyc_document_type_check CHECK (document_type IN ('passport', 'drivers_license', 'national_id')),
  CONSTRAINT kyc_status_check CHECK (status IN ('pending', 'approved', 'rejected'))
);

-- 2. Enable RLS
ALTER TABLE public.kyc ENABLE ROW LEVEL SECURITY;

-- 3. Create basic RLS policies
DROP POLICY IF EXISTS "Users can manage their own KYC" ON public.kyc;
CREATE POLICY "Users can manage their own KYC" ON public.kyc
FOR ALL USING (auth.uid() = user_id);

-- 4. Create storage policies for 'kyc' bucket
DROP POLICY IF EXISTS "KYC storage access" ON storage.objects;
CREATE POLICY "KYC storage access" ON storage.objects
FOR ALL USING (
  bucket_id = 'kyc' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

-- 5. Create indexes
CREATE INDEX IF NOT EXISTS kyc_user_id_idx ON public.kyc(user_id);
CREATE INDEX IF NOT EXISTS kyc_status_idx ON public.kyc(status);

SELECT 'KYC setup complete' as result;

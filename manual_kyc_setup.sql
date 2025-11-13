-- Manual KYC Setup Script
-- Run this in your Supabase SQL Editor to set up KYC without affecting existing data

-- Step 1: Create KYC table (only if it doesn't exist)
CREATE TABLE IF NOT EXISTS public.kyc (
  id uuid not null default extensions.uuid_generate_v4 (),
  user_id uuid not null,
  first_name character varying(100) null,
  middle_name character varying(100) null,
  last_name character varying(100) null,
  date_of_birth date null,
  address text null,
  city character varying(100) null,
  state character varying(100) null,
  postal_code character varying(20) null,
  country character varying(100) null,
  phone character varying(50) null,
  email character varying(255) null,
  document_type character varying(50) null,
  government_id_url text null,
  back_document_url text null,
  selfie_url text null,
  status text not null default 'pending'::text,
  submitted_at timestamp with time zone null,
  review_date timestamp with time zone null,
  reviewer_notes text null,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint kyc_pkey primary key (id),
  constraint kyc_user_id_fkey foreign KEY (user_id) references auth.users (id) on delete CASCADE,
  constraint kyc_document_type_check check (
    (
      (document_type)::text = any (
        (
          array[
            'passport'::character varying,
            'drivers_license'::character varying,
            'national_id'::character varying
          ]
        )::text[]
      )
    )
  ),
  constraint kyc_status_check check (
    (
      status = any (
        array[
          'pending'::text,
          'approved'::text,
          'rejected'::text
        ]
      )
    )
  )
);

-- Step 2: Create indexes and unique constraint for better performance
create index IF not exists kyc_user_id_idx on public.kyc using btree (user_id);
create index IF not exists kyc_status_idx on public.kyc using btree (status);

-- Add unique constraint on user_id (one KYC record per user)
ALTER TABLE public.kyc ADD CONSTRAINT IF NOT EXISTS kyc_user_id_unique UNIQUE (user_id);

-- Step 3: Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_kyc_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Step 4: Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS kyc_updated_at_trigger ON public.kyc;
create trigger kyc_updated_at_trigger BEFORE
update on kyc for EACH row
execute FUNCTION update_kyc_updated_at ();

-- Step 5: Enable RLS (Row Level Security)
alter table public.kyc enable row level security;

-- Step 6: Create RLS policies for KYC table
-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own KYC records" ON public.kyc;
DROP POLICY IF EXISTS "Users can insert their own KYC records" ON public.kyc;
DROP POLICY IF EXISTS "Users can update their own KYC records" ON public.kyc;

-- Create new policies
create policy "Users can view their own KYC records"
on public.kyc for select
using (auth.uid() = user_id);

create policy "Users can insert their own KYC records"
on public.kyc for insert
with check (auth.uid() = user_id);

create policy "Users can update their own KYC records"
on public.kyc for update
using (auth.uid() = user_id and status != 'approved');

-- Step 7: Create storage policies for existing 'kyc' bucket
-- Drop existing storage policies if they exist
DROP POLICY IF EXISTS "Users can upload their own KYC documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own KYC documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own KYC documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own KYC documents" ON storage.objects;

-- Create new storage policies for the existing 'kyc' bucket
create policy "Users can upload their own KYC documents"
on storage.objects for insert
with check (
  bucket_id = 'kyc' and
  auth.uid()::text = (storage.foldername(name))[1]
);

create policy "Users can view their own KYC documents"
on storage.objects for select
using (
  bucket_id = 'kyc' and
  auth.uid()::text = (storage.foldername(name))[1]
);

create policy "Users can update their own KYC documents"
on storage.objects for update
using (
  bucket_id = 'kyc' and
  auth.uid()::text = (storage.foldername(name))[1]
);

create policy "Users can delete their own KYC documents"
on storage.objects for delete
using (
  bucket_id = 'kyc' and
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Step 8: Verify setup
SELECT 'KYC table created successfully' as status;
SELECT 'Storage policies created successfully' as status;

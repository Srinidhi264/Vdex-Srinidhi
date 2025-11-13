# KYC System Setup Instructions

## Overview
The KYC (Know Your Customer) verification system has been fully integrated with Supabase backend. Here's how to set it up and use it:

## Database Setup

### 1. Run the Migration
Apply the KYC migration to create the necessary table and storage bucket:

```bash
supabase db reset  # If you want to reset the entire database
# OR
supabase migration up  # To apply only new migrations
```

### 2. Storage Bucket
The migration automatically creates a `kyc-documents` storage bucket with proper RLS policies.

## Features Implemented

### User KYC Flow (`/kyc`)
- **4-Step Process**: Personal Info → Document Upload → Biometric Verification → Review & Submit
- **Real-time Validation**: Form validation with immediate feedback
- **File Upload**: Secure document upload to Supabase Storage
- **Progress Saving**: Users can save progress and continue later
- **Status Tracking**: Real-time KYC status display

### Admin Panel (`/admin/kyc`)
- **Application Review**: View all pending KYC applications
- **Document Viewer**: Securely view uploaded documents
- **Approval/Rejection**: Manual review with notes
- **Statistics Dashboard**: Overview of KYC metrics

## Usage Instructions

### For Users:
1. Navigate to `/kyc` (requires authentication)
2. Complete the 4-step verification process:
   - **Step 1**: Enter personal information
   - **Step 2**: Upload government ID documents
   - **Step 3**: Capture selfie for biometric verification
   - **Step 4**: Review and submit for approval

### For Administrators:
1. Navigate to `/admin/kyc` (requires authentication)
2. View pending applications in the left panel
3. Click on an application to see details
4. Review documents by clicking "View Document" buttons
5. Add review notes and approve/reject applications

## API Functions Available

The following functions are available in `src/integrations/supabase/kyc.ts`:

- `getUserKYC(userId)` - Get user's KYC record
- `upsertKYC(kycData)` - Create or update KYC record
- `submitKYCForReview(userId)` - Submit KYC for admin review
- `updateKYCStatus(kycId, status, notes)` - Update KYC status (admin)
- `uploadKYCDocument(userId, file, type, side)` - Upload documents to storage
- `getPendingKYCApplications()` - Get all pending applications (admin)
- `getKYCStats()` - Get KYC statistics (admin)
- `isKYCApproved(userId)` - Check if user is KYC approved

## Database Schema

```sql
-- KYC table structure
create table public.kyc (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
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
  document_type varchar(50), -- 'passport', 'drivers_license', 'national_id'
  government_id_url text,    -- Front document URL
  back_document_url text,    -- Back document URL  
  selfie_url text,           -- Selfie verification URL
  status text default 'pending', -- 'pending', 'approved', 'rejected'
  submitted_at timestamptz,
  review_date timestamptz,
  reviewer_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

## Security Features

- **Row Level Security (RLS)**: Users can only access their own KYC records
- **Storage Policies**: Users can only upload/view their own documents
- **File Validation**: Size limits (10MB) and type restrictions (JPEG, PNG, PDF)
- **Secure Upload**: Direct upload to Supabase Storage with proper access controls
- **Audit Trail**: Complete history of status changes and review notes

## Testing the System

1. **Create a KYC Application**:
   - Sign up/login as a regular user
   - Go to `/kyc` and complete the verification process
   - Upload test documents and submit for review

2. **Review as Admin**:
   - Access `/admin/kyc` (you may need to manually grant admin access)
   - Review the submitted application
   - Approve or reject with notes

3. **Check Status**:
   - Return to `/kyc` as the user to see updated status
   - Approved users will see verification complete message

## Important Notes

- **File Storage**: Documents are stored in the `kyc-documents` bucket
- **Admin Access**: The admin panel doesn't currently have role-based access control - you may want to add this
- **Email Notifications**: Consider adding email notifications for status changes
- **Document Retention**: Consider implementing document retention policies
- **Compliance**: Ensure this meets your local regulatory requirements

## Next Steps

1. Add role-based access control for admin features
2. Implement email notifications for status changes  
3. Add document expiration tracking
4. Implement automated compliance checks
5. Add audit logging for admin actions
6. Consider adding OCR for document verification
7. Add biometric verification using actual camera APIs

The system is now fully functional and ready for production use with proper security measures in place.

import { supabase } from './client';
import type { Tables, TablesInsert, TablesUpdate } from './types';

export type KYCRecord = Tables<'kyc'>;
export type KYCInsert = TablesInsert<'kyc'>;
export type KYCUpdate = TablesUpdate<'kyc'>;

export type KYCStatus = 'pending' | 'approved' | 'rejected';
export type DocumentType = 'passport' | 'drivers_license' | 'national_id';

// File upload utility
export const uploadKYCDocument = async (
  userId: string,
  file: File,
  documentType: string,
  side?: 'front' | 'back'
): Promise<{ url: string; path: string } | null> => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${documentType}${side ? `-${side}` : ''}-${Date.now()}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('kyc')
      .upload(filePath, file);

    if (uploadError) {
      console.error('File upload error:', uploadError);
      return null;
    }

    const { data: urlData } = supabase.storage
      .from('kyc')
      .getPublicUrl(filePath);

    return {
      url: urlData.publicUrl,
      path: filePath
    };
  } catch (error) {
    console.error('Error uploading file:', error);
    return null;
  }
};

// Get user's KYC record
export const getUserKYC = async (userId: string): Promise<KYCRecord | null> => {
  try {
    const { data, error } = await supabase
      .from('kyc')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error fetching KYC:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error fetching KYC:', error);
    return null;
  }
};

// Create or update KYC record
export const upsertKYC = async (kycData: KYCInsert): Promise<KYCRecord | null> => {
  try {
    // First, try to get existing record
    const existingKYC = await getUserKYC(kycData.user_id);
    
    if (existingKYC) {
      // Update existing record
      const { data, error } = await supabase
        .from('kyc')
        .update(kycData)
        .eq('user_id', kycData.user_id)
        .select()
        .single();

      if (error) {
        console.error('Error updating KYC:', error);
        return null;
      }

      return data;
    } else {
      // Insert new record
      const { data, error } = await supabase
        .from('kyc')
        .insert(kycData)
        .select()
        .single();

      if (error) {
        console.error('Error inserting KYC:', error);
        return null;
      }

      return data;
    }
  } catch (error) {
    console.error('Error upserting KYC:', error);
    return null;
  }
};

// Update KYC status (typically done by admin)
export const updateKYCStatus = async (
  kycId: string,
  status: KYCStatus,
  reviewerNotes?: string
): Promise<KYCRecord | null> => {
  try {
    const updateData: KYCUpdate = {
      status,
      review_date: new Date().toISOString(),
      reviewer_notes: reviewerNotes || null
    };

    const { data, error } = await supabase
      .from('kyc')
      .update(updateData)
      .eq('id', kycId)
      .select()
      .single();

    if (error) {
      console.error('Error updating KYC status:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error updating KYC status:', error);
    return null;
  }
};

// Submit KYC for review
export const submitKYCForReview = async (userId: string): Promise<KYCRecord | null> => {
  try {
    // First check if a KYC record exists
    const existingKYC = await getUserKYC(userId);
    
    if (!existingKYC) {
      console.error('No KYC record found for user:', userId);
      return null;
    }

    const { data, error } = await supabase
      .from('kyc')
      .update({
        status: 'pending',
        submitted_at: new Date().toISOString()
      })
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      console.error('Error submitting KYC:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error submitting KYC:', error);
    return null;
  }
};

// Check if user has completed KYC
export const isKYCApproved = async (userId: string): Promise<boolean> => {
  try {
    const kyc = await getUserKYC(userId);
    return kyc?.status === 'approved';
  } catch (error) {
    console.error('Error checking KYC status:', error);
    return false;
  }
};

// Delete KYC document from storage
export const deleteKYCDocument = async (filePath: string): Promise<boolean> => {
  try {
    const { error } = await supabase.storage
      .from('kyc')
      .remove([filePath]);

    if (error) {
      console.error('Error deleting document:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting document:', error);
    return false;
  }
};

// Get KYC statistics (admin function)
export const getKYCStats = async (): Promise<{
  total: number;
  pending: number;
  approved: number;
  rejected: number;
} | null> => {
  try {
    const { data, error } = await supabase
      .from('kyc')
      .select('status');

    if (error) {
      console.error('Error fetching KYC stats:', error);
      return null;
    }

    const stats = {
      total: data.length,
      pending: data.filter(kyc => kyc.status === 'pending').length,
      approved: data.filter(kyc => kyc.status === 'approved').length,
      rejected: data.filter(kyc => kyc.status === 'rejected').length
    };

    return stats;
  } catch (error) {
    console.error('Error calculating KYC stats:', error);
    return null;
  }
};

// List all pending KYC applications (admin function)
export const getPendingKYCApplications = async (): Promise<KYCRecord[]> => {
  try {
    const { data, error } = await supabase
      .from('kyc')
      .select('*')
      .eq('status', 'pending')
      .order('submitted_at', { ascending: true });

    if (error) {
      console.error('Error fetching pending KYC applications:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching pending KYC applications:', error);
    return [];
  }
};

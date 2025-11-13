import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Mail, Calendar, Shield, CheckCircle, Clock, AlertTriangle, FileText } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserKYC, type KYCRecord, type KYCStatus } from '@/integrations/supabase/kyc';

const Profile = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [kycRecord, setKycRecord] = useState<KYCRecord | null>(null);
  const [kycStatus, setKycStatus] = useState<KYCStatus | 'not_started'>('not_started');
  const [isLoadingKYC, setIsLoadingKYC] = useState(true);

  const getUserInitials = () => {
    if (user?.user_metadata?.full_name) {
      const names = user.user_metadata.full_name.split(' ');
      return names.length > 1 
        ? `${names[0][0]}${names[1][0]}`.toUpperCase()
        : names[0][0].toUpperCase();
    }
    return user?.email?.[0]?.toUpperCase() || 'U';
  };

  // Load KYC status
  useEffect(() => {
    const loadKYCStatus = async () => {
      if (!user?.id) return;

      setIsLoadingKYC(true);
      try {
        const kyc = await getUserKYC(user.id);
        if (kyc) {
          setKycRecord(kyc);
          setKycStatus(kyc.status as KYCStatus);
        } else {
          setKycStatus('not_started');
        }
      } catch (error) {
        console.error('Error loading KYC status:', error);
        setKycStatus('not_started');
      } finally {
        setIsLoadingKYC(false);
      }
    };

    loadKYCStatus();
  }, [user?.id]);

  // KYC Status Component
  const KYCStatusDisplay = () => {
    if (isLoadingKYC) {
      return (
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-gray-500 rounded-full animate-pulse"></div>
          <span className="text-[#B3B3B3]">Loading KYC Status...</span>
        </div>
      );
    }

    const statusConfig = {
      not_started: {
        icon: <FileText className="w-4 h-4 text-[#B3B3B3]" />,
        text: 'KYC Not Started',
        color: 'text-[#B3B3B3]',
        dotColor: 'bg-gray-500',
        showButton: true,
        buttonText: 'Complete KYC',
        buttonAction: () => navigate('/kyc')
      },
      pending: {
        icon: <Clock className="w-4 h-4 text-yellow-500" />,
        text: 'KYC Under Review',
        color: 'text-yellow-500',
        dotColor: 'bg-yellow-500',
        showButton: false,
        buttonText: '',
        buttonAction: () => {}
      },
      approved: {
        icon: <CheckCircle className="w-4 h-4 text-green-500" />,
        text: 'KYC Verified ✅',
        color: 'text-green-500',
        dotColor: 'bg-green-500',
        showButton: false,
        buttonText: '',
        buttonAction: () => {}
      },
      rejected: {
        icon: <AlertTriangle className="w-4 h-4 text-red-500" />,
        text: 'KYC Rejected',
        color: 'text-red-500',
        dotColor: 'bg-red-500',
        showButton: true,
        buttonText: 'Retry KYC',
        buttonAction: () => navigate('/kyc')
      }
    };

    const config = statusConfig[kycStatus];

    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 ${config.dotColor} rounded-full`}></div>
          <span className={config.color}>{config.text}</span>
          {config.icon}
        </div>
        
        {config.showButton && (
          <Button
            onClick={config.buttonAction}
            size="sm"
            className="bg-[#E66B2D] hover:bg-[#FF7F3E] text-white"
          >
            {config.buttonText}
          </Button>
        )}
        
        {kycRecord?.submitted_at && (
          <div className="text-xs text-[#B3B3B3]">
            Submitted: {new Date(kycRecord.submitted_at).toLocaleDateString()}
          </div>
        )}
        
        {kycRecord?.review_date && kycStatus === 'rejected' && kycRecord.reviewer_notes && (
          <div className="text-xs text-red-400 mt-1">
            Reason: {kycRecord.reviewer_notes}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-white mb-8">Profile Settings</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Overview */}
          <Card className="vdex-card">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <User className="w-5 h-5 text-[#E66B2D]" />
                Profile Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col items-center">
                <Avatar className="h-24 w-24 border-2 border-[#E66B2D]">
                  <AvatarImage src={user?.user_metadata?.avatar_url} />
                  <AvatarFallback className="bg-gradient-to-br from-[#E66B2D] to-[#FF7F3E] text-white font-semibold text-lg">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
                
                <div className="text-center mt-4">
                  <h3 className="text-xl font-semibold text-white">
                    {user?.user_metadata?.full_name || 'V-DEX User'}
                  </h3>
                  <p className="text-[#B3B3B3] text-sm">
                    {user?.email}
                  </p>
                </div>
              </div>
              
              <Button
                onClick={() => signOut()}
                variant="outline"
                className="w-full border-[rgba(230,107,45,0.2)] text-[#E66B2D] hover:bg-[rgba(230,107,45,0.1)]"
              >
                Sign Out
              </Button>
            </CardContent>
          </Card>

          {/* Account Information */}
          <Card className="vdex-card lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#E66B2D]" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[#B3B3B3] text-sm flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email Address
                  </label>
                  <div className="p-3 bg-[rgba(25,25,25,0.5)] border border-[rgba(230,107,45,0.2)] rounded-lg">
                    <span className="text-white">{user?.email}</span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-[#B3B3B3] text-sm flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Member Since
                  </label>
                  <div className="p-3 bg-[rgba(25,25,25,0.5)] border border-[rgba(230,107,45,0.2)] rounded-lg">
                    <span className="text-white">
                      {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-[#B3B3B3] text-sm">
                    User ID
                  </label>
                  <div className="p-3 bg-[rgba(25,25,25,0.5)] border border-[rgba(230,107,45,0.2)] rounded-lg">
                    <span className="text-white font-mono text-xs">
                      {user?.id}
                    </span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-[#B3B3B3] text-sm">
                    Authentication Provider
                  </label>
                  <div className="p-3 bg-[rgba(25,25,25,0.5)] border border-[rgba(230,107,45,0.2)] rounded-lg">
                    <span className="text-white capitalize">
                      {user?.app_metadata?.provider || 'email'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="pt-4 border-t border-[rgba(230,107,45,0.2)]">
                <h4 className="text-white font-semibold mb-2">Account Status</h4>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-[#B3B3B3]">Active Account</span>
                </div>
                {user?.email_confirmed_at && (
                  <div className="flex items-center gap-2 mt-1">
                    <div className="w-3 h-3 bg-[#E66B2D] rounded-full"></div>
                    <span className="text-[#B3B3B3]">Email Verified</span>
                  </div>
                )}
              </div>

              {/* KYC Status Section */}
              <div className="pt-4 border-t border-[rgba(230,107,45,0.2)]">
                <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#E66B2D]" />
                  KYC Verification Status
                </h4>
                <KYCStatusDisplay />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;

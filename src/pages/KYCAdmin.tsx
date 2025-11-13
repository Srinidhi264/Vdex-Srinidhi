import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from '@/components/ui/use-toast';
import { 
  getPendingKYCApplications, 
  updateKYCStatus, 
  getKYCStats,
  type KYCRecord 
} from '@/integrations/supabase/kyc';
import { 
  Shield, 
  User, 
  FileText, 
  Camera, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye,
  UserCheck,
  AlertTriangle,
  RefreshCw,
  Calendar,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';

const KYCAdmin = () => {
  const [pendingApplications, setPendingApplications] = useState<KYCRecord[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [selectedApplication, setSelectedApplication] = useState<KYCRecord | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  // Load pending applications and stats
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [applications, statistics] = await Promise.all([
        getPendingKYCApplications(),
        getKYCStats()
      ]);

      setPendingApplications(applications);
      setStats(statistics);
    } catch (error) {
      console.error('Error loading KYC data:', error);
      toast({
        title: "Error Loading Data",
        description: "Failed to load KYC applications.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (applicationId: string, status: 'approved' | 'rejected') => {
    setIsProcessing(true);
    try {
      const result = await updateKYCStatus(applicationId, status, reviewNotes);
      
      if (result) {
        toast({
          title: status === 'approved' ? "Application Approved" : "Application Rejected",
          description: `KYC application has been ${status}.`,
        });

        // Refresh data
        await loadData();
        setSelectedApplication(null);
        setReviewNotes('');
      } else {
        throw new Error('Failed to update status');
      }
    } catch (error) {
      console.error('Error updating KYC status:', error);
      toast({
        title: "Update Failed",
        description: "Failed to update KYC status. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusBadge = (status: string) => {
    const config = {
      pending: { color: 'bg-yellow-500', text: 'Pending Review' },
      approved: { color: 'bg-green-500', text: 'Approved' },
      rejected: { color: 'bg-red-500', text: 'Rejected' }
    };

    const statusConfig = config[status as keyof typeof config] || config.pending;

    return (
      <Badge className={`${statusConfig.color} text-white`}>
        {statusConfig.text}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
        <div className="flex items-center gap-3 text-white">
          <RefreshCw className="w-8 h-8 animate-spin text-[#E66B2D]" />
          <span className="text-lg">Loading KYC Admin Panel...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D0D0D] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">KYC Administration</h1>
            <p className="text-[#B3B3B3]">Review and manage user verification applications</p>
          </div>
          <Button
            onClick={loadData}
            variant="outline"
            className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="vdex-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[#B3B3B3] text-sm">Total Applications</p>
                    <p className="text-2xl font-bold text-white">{stats.total}</p>
                  </div>
                  <UserCheck className="w-8 h-8 text-[#E66B2D]" />
                </div>
              </CardContent>
            </Card>

            <Card className="vdex-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[#B3B3B3] text-sm">Pending Review</p>
                    <p className="text-2xl font-bold text-yellow-500">{stats.pending}</p>
                  </div>
                  <Clock className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="vdex-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[#B3B3B3] text-sm">Approved</p>
                    <p className="text-2xl font-bold text-green-500">{stats.approved}</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="vdex-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[#B3B3B3] text-sm">Rejected</p>
                    <p className="text-2xl font-bold text-red-500">{stats.rejected}</p>
                  </div>
                  <XCircle className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Applications List */}
          <Card className="vdex-card">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#E66B2D]" />
                Pending Applications ({pendingApplications.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 max-h-[600px] overflow-y-auto">
              {pendingApplications.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                  <p className="text-[#B3B3B3]">No pending applications to review</p>
                </div>
              ) : (
                pendingApplications.map((application) => (
                  <motion.div
                    key={application.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                      selectedApplication?.id === application.id
                        ? 'border-[#E66B2D] bg-[rgba(230,107,45,0.1)]'
                        : 'border-[rgba(230,107,45,0.2)] hover:border-[rgba(230,107,45,0.4)]'
                    }`}
                    onClick={() => setSelectedApplication(application)}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <User className="w-5 h-5 text-[#E66B2D]" />
                        <div>
                          <p className="text-white font-semibold">
                            {application.first_name} {application.last_name}
                          </p>
                          <p className="text-[#B3B3B3] text-sm">{application.email}</p>
                        </div>
                      </div>
                      {getStatusBadge(application.status)}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-[#B3B3B3]">Submitted:</span>
                        <span className="text-white ml-1">{formatDate(application.submitted_at)}</span>
                      </div>
                      <div>
                        <span className="text-[#B3B3B3]">Document:</span>
                        <span className="text-white ml-1">{application.document_type || 'N/A'}</span>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Application Details */}
          <Card className="vdex-card">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Eye className="w-5 h-5 text-[#E66B2D]" />
                Application Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedApplication ? (
                <div className="space-y-6">
                  {/* Personal Information */}
                  <div>
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                      <User className="w-4 h-4 text-[#E66B2D]" />
                      Personal Information
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[#B3B3B3]">Full Name:</span>
                        <span className="text-white">
                          {selectedApplication.first_name} {selectedApplication.middle_name} {selectedApplication.last_name}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#B3B3B3]">Date of Birth:</span>
                        <span className="text-white">{formatDate(selectedApplication.date_of_birth)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#B3B3B3]">Email:</span>
                        <span className="text-white">{selectedApplication.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#B3B3B3]">Phone:</span>
                        <span className="text-white">{selectedApplication.phone || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#B3B3B3]">Address:</span>
                        <span className="text-white text-right max-w-xs">
                          {selectedApplication.address}, {selectedApplication.city}, {selectedApplication.state} {selectedApplication.postal_code}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Documents */}
                  <div>
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#E66B2D]" />
                      Verification Documents
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <span className="text-[#B3B3B3] text-sm">Document Type:</span>
                        <span className="text-white ml-2">{selectedApplication.document_type || 'N/A'}</span>
                      </div>
                      
                      {selectedApplication.government_id_url && (
                        <div>
                          <Label className="text-[#B3B3B3] text-sm">Government ID (Front)</Label>
                          <div className="mt-1">
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
                              onClick={() => window.open(selectedApplication.government_id_url!, '_blank')}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View Document
                            </Button>
                          </div>
                        </div>
                      )}

                      {selectedApplication.back_document_url && (
                        <div>
                          <Label className="text-[#B3B3B3] text-sm">Government ID (Back)</Label>
                          <div className="mt-1">
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
                              onClick={() => window.open(selectedApplication.back_document_url!, '_blank')}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View Document
                            </Button>
                          </div>
                        </div>
                      )}

                      {selectedApplication.selfie_url && (
                        <div>
                          <Label className="text-[#B3B3B3] text-sm">Selfie Verification</Label>
                          <div className="mt-1">
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
                              onClick={() => window.open(selectedApplication.selfie_url!, '_blank')}
                            >
                              <Camera className="w-4 h-4 mr-2" />
                              View Selfie
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Review Notes */}
                  <div>
                    <Label htmlFor="reviewNotes" className="text-white">Review Notes</Label>
                    <Textarea
                      id="reviewNotes"
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      placeholder="Add notes about your review decision..."
                      className="mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white placeholder:text-[#666]"
                      rows={3}
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleStatusUpdate(selectedApplication.id, 'approved')}
                      disabled={isProcessing}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                    >
                      {isProcessing ? (
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <CheckCircle className="w-4 h-4 mr-2" />
                      )}
                      Approve
                    </Button>
                    <Button
                      onClick={() => handleStatusUpdate(selectedApplication.id, 'rejected')}
                      disabled={isProcessing}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                    >
                      {isProcessing ? (
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <XCircle className="w-4 h-4 mr-2" />
                      )}
                      Reject
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Eye className="w-12 h-12 text-[#B3B3B3] mx-auto mb-4" />
                  <p className="text-[#B3B3B3]">Select an application to view details</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default KYCAdmin;

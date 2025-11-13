import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { 
  getUserKYC, 
  upsertKYC, 
  submitKYCForReview, 
  uploadKYCDocument,
  type KYCRecord,
  type KYCInsert,
  type KYCStatus,
  type DocumentType
} from '@/integrations/supabase/kyc';
import { 
  Shield, 
  User, 
  FileText, 
  Camera, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  ChevronRight, 
  ChevronLeft,
  Upload,
  X,
  Eye,
  Save,
  Play,
  Pause,
  RefreshCw,
  AlertCircle,
  MapPin,
  Calendar,
  Phone,
  Mail,
  CreditCard,
  UserCheck
} from 'lucide-react';

// Types
interface PersonalInfo {
  firstName: string;
  middleName: string;
  lastName: string;
  dateOfBirth: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  phone: string;
  email: string;
}

interface DocumentFile {
  file: File;
  preview: string;
  type: 'front' | 'back';
  url?: string;
  path?: string;
}

interface KYCData {
  personalInfo: PersonalInfo;
  documentType: string;
  documents: DocumentFile[];
  selfie: string | null;
  status: 'not_started' | 'pending' | 'approved' | 'rejected' | 'in_progress';
}

const KYCPage = () => {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [kycStatus, setKycStatus] = useState<KYCStatus | 'not_started' | 'in_progress'>('not_started');
  const [kycRecord, setKycRecord] = useState<KYCRecord | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Form data
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({
    firstName: '',
    middleName: '',
    lastName: '',
    dateOfBirth: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    phone: '',
    email: ''
  });

  const [documentType, setDocumentType] = useState('');
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [selfie, setSelfie] = useState<string | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load existing KYC data on component mount
  useEffect(() => {
    const loadKYCData = async () => {
      if (!user?.id) return;

      setIsLoading(true);
      try {
        const existingKYC = await getUserKYC(user.id);
        
        if (existingKYC) {
          setKycRecord(existingKYC);
          setKycStatus(existingKYC.status as KYCStatus);
          
          // Populate form with existing data
          if (existingKYC.first_name || existingKYC.last_name) {
            setPersonalInfo({
              firstName: existingKYC.first_name || '',
              middleName: existingKYC.middle_name || '',
              lastName: existingKYC.last_name || '',
              dateOfBirth: existingKYC.date_of_birth || '',
              address: existingKYC.address || '',
              city: existingKYC.city || '',
              state: existingKYC.state || '',
              postalCode: existingKYC.postal_code || '',
              phone: existingKYC.phone || '',
              email: existingKYC.email || ''
            });
          }
          
          if (existingKYC.document_type) {
            setDocumentType(existingKYC.document_type);
          }

          // If KYC is in progress, show the form
          if (existingKYC.status === 'pending' && !existingKYC.submitted_at) {
            setKycStatus('in_progress');
          }
        } else {
          setKycStatus('not_started');
        }
      } catch (error) {
        console.error('Error loading KYC data:', error);
        toast({
          title: "Error Loading Data",
          description: "Failed to load your KYC information. Please try again.",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadKYCData();
  }, [user?.id]);

  const steps = [
    { id: 1, title: 'Personal Information', description: 'Basic details and contact information', icon: <User className="w-5 h-5" /> },
    { id: 2, title: 'Document Upload', description: 'Identity verification documents', icon: <FileText className="w-5 h-5" /> },
    { id: 3, title: 'Biometric Verification', description: 'Selfie for identity confirmation', icon: <Camera className="w-5 h-5" /> },
    { id: 4, title: 'Review & Submit', description: 'Final review and submission', icon: <CheckCircle className="w-5 h-5" /> }
  ];

  const documentTypes = [
    { value: 'passport', label: 'Passport', sides: ['front'] },
    { value: 'drivers_license', label: "Driver's License", sides: ['front', 'back'] },
    { value: 'national_id', label: 'National ID', sides: ['front', 'back'] }
  ];

  // KYC Status Component
  const KYCStatusDisplay = () => {
    const statusConfig = {
      not_started: {
        icon: <Play className="w-5 h-5" />,
        title: 'KYC Verification Not Started',
        description: 'Complete your identity verification to access all features',
        color: 'text-[#B3B3B3]',
        bgColor: 'bg-[rgba(25,25,25,0.3)]',
        borderColor: 'border-[rgba(230,107,45,0.2)]'
      },
      pending: {
        icon: <Clock className="w-5 h-5" />,
        title: 'Verification Under Review',
        description: 'Your documents are being reviewed. This typically takes 1-3 business days.',
        color: 'text-yellow-500',
        bgColor: 'bg-yellow-500/10',
        borderColor: 'border-yellow-500/20'
      },
      approved: {
        icon: <CheckCircle className="w-5 h-5" />,
        title: 'Verification Approved',
        description: 'Your identity has been verified successfully. All features are now available.',
        color: 'text-green-500',
        bgColor: 'bg-green-500/10',
        borderColor: 'border-green-500/20'
      },
      rejected: {
        icon: <AlertTriangle className="w-5 h-5" />,
        title: 'Verification Failed',
        description: 'Your verification was rejected. Please review and resubmit your documents.',
        color: 'text-red-500',
        bgColor: 'bg-red-500/10',
        borderColor: 'border-red-500/20'
      },
      in_progress: {
        icon: <RefreshCw className="w-5 h-5 animate-spin" />,
        title: 'Verification In Progress',
        description: 'You can save your progress and continue later.',
        color: 'text-[#E66B2D]',
        bgColor: 'bg-[rgba(230,107,45,0.1)]',
        borderColor: 'border-[rgba(230,107,45,0.2)]'
      }
    };

    const config = statusConfig[kycStatus];

    return (
      <Card className={`vdex-card ${config.borderColor}`}>
        <CardContent className="p-6">
          <div className={`flex items-center gap-4 p-4 rounded-lg ${config.bgColor}`}>
            <div className={`${config.color}`}>
              {config.icon}
            </div>
            <div className="flex-1">
              <h3 className={`font-semibold ${config.color}`}>
                {config.title}
              </h3>
              <p className="text-[#B3B3B3] text-sm mt-1">
                {config.description}
              </p>
            </div>
            {kycStatus === 'not_started' && (
              <Button 
                onClick={() => {
                  setKycStatus('in_progress');
                  setCurrentStep(1);
                }}
                className="vdex-gradient-button text-white"
              >
                Start Verification
              </Button>
            )}
            {kycStatus === 'rejected' && (
              <Button 
                onClick={() => {
                  setKycStatus('in_progress');
                  setCurrentStep(1);
                }}
                className="vdex-gradient-button text-white"
              >
                Retry Verification
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  // Validation functions
  const validatePersonalInfo = () => {
    const newErrors: Record<string, string> = {};
    
    if (!personalInfo.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!personalInfo.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!personalInfo.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
    if (!personalInfo.address.trim()) newErrors.address = 'Address is required';
    if (!personalInfo.city.trim()) newErrors.city = 'City is required';
    if (!personalInfo.state.trim()) newErrors.state = 'State is required';
    if (!personalInfo.postalCode.trim()) newErrors.postalCode = 'Postal code is required';
    if (!personalInfo.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!personalInfo.email.trim()) newErrors.email = 'Email is required';
    
    // Email validation
    if (personalInfo.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalInfo.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    // Date validation (must be 18+ years old)
    if (personalInfo.dateOfBirth) {
      const today = new Date();
      const birthDate = new Date(personalInfo.dateOfBirth);
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 18) {
        newErrors.dateOfBirth = 'You must be at least 18 years old';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateDocuments = () => {
    const selectedDoc = documentTypes.find(d => d.value === documentType);
    if (!selectedDoc) {
      toast({
        title: "Document Type Required",
        description: "Please select a document type",
        variant: "destructive"
      });
      return false;
    }

    const requiredSides = selectedDoc.sides;
    const uploadedSides = documents.map(d => d.type);
    
    for (const side of requiredSides) {
      if (!uploadedSides.includes(side as 'front' | 'back')) {
        toast({
          title: "Missing Document",
          description: `Please upload the ${side} of your ${selectedDoc.label}`,
          variant: "destructive"
        });
        return false;
      }
    }

    return true;
  };

  // File upload handler
  const handleFileUpload = useCallback(async (files: FileList | null, type: 'front' | 'back') => {
    if (!files || files.length === 0 || !user?.id) return;

    const file = files[0];
    
    // File size validation (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please upload a file smaller than 10MB",
        variant: "destructive"
      });
      return;
    }

    // File type validation
    if (!file.type.match(/^image\/(jpeg|jpg|png|pdf)$/)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload a JPEG, PNG, or PDF file",
        variant: "destructive"
      });
      return;
    }

    // Show loading state
    const uploadingToast = toast({
      title: "Uploading...",
      description: `Uploading ${type} document to secure storage`,
    });

    try {
      // Upload to Supabase Storage
      const uploadResult = await uploadKYCDocument(user.id, file, documentType, type);
      
      if (!uploadResult) {
        throw new Error('Upload failed');
      }

      const preview = URL.createObjectURL(file);
      
      setDocuments(prev => {
        const filtered = prev.filter(d => d.type !== type);
        return [...filtered, { file, preview, type, url: uploadResult.url, path: uploadResult.path }];
      });

      toast({
        title: "File Uploaded",
        description: `${type} document uploaded successfully`,
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload Failed",
        description: "Failed to upload document. Please try again.",
        variant: "destructive"
      });
    }
  }, [user?.id, documentType]);

  // Selfie capture
  const handleSelfieCapture = () => {
    // Mock selfie capture - in real app, this would use camera API
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#2D2D2D';
      ctx.fillRect(0, 0, 640, 480);
      ctx.fillStyle = '#E66B2D';
      ctx.font = '20px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Mock Selfie Captured', 320, 240);
      setSelfie(canvas.toDataURL());
      setCameraActive(false);
      toast({
        title: "Selfie Captured",
        description: "Your selfie has been captured successfully",
      });
    }
  };

  // Save progress
  const handleSaveProgress = async () => {
    if (!user?.id) return;
    
    setIsSaving(true);
    try {
      const frontDoc = documents.find(d => d.type === 'front');
      const backDoc = documents.find(d => d.type === 'back');

      const kycData: KYCInsert = {
        user_id: user.id,
        first_name: personalInfo.firstName || null,
        middle_name: personalInfo.middleName || null,
        last_name: personalInfo.lastName || null,
        date_of_birth: personalInfo.dateOfBirth || null,
        address: personalInfo.address || null,
        city: personalInfo.city || null,
        state: personalInfo.state || null,
        postal_code: personalInfo.postalCode || null,
        phone: personalInfo.phone || null,
        email: personalInfo.email || null,
        document_type: documentType || null,
        government_id_url: frontDoc?.url || null,
        back_document_url: backDoc?.url || null,
        selfie_url: selfie || null,
        status: 'pending' // Will be overridden by default
      };

      const result = await upsertKYC(kycData);
      
      if (result) {
        setKycRecord(result);
        toast({
          title: "Progress Saved",
          description: "Your KYC progress has been saved. You can continue later.",
        });
      } else {
        throw new Error('Failed to save KYC data');
      }
    } catch (error) {
      console.error('Error saving KYC:', error);
      toast({
        title: "Save Failed",
        description: "Failed to save your progress. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Submit KYC
  const handleSubmit = async () => {
    if (!user?.id) return;
    
    setIsSubmitting(true);
    try {
      // First save the current progress
      await handleSaveProgress();
      
      // Then submit for review
      const result = await submitKYCForReview(user.id);
      
      if (result) {
        setKycRecord(result);
        setKycStatus('pending');
        toast({
          title: "KYC Submitted Successfully",
          description: "Your verification documents have been submitted for review. You will be notified once the review is complete.",
        });
      } else {
        throw new Error('Failed to submit KYC');
      }
    } catch (error) {
      console.error('Error submitting KYC:', error);
      toast({
        title: "Submission Failed",
        description: "Failed to submit your KYC application. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Navigation
  const handleNext = () => {
    if (currentStep === 1 && !validatePersonalInfo()) return;
    if (currentStep === 2 && !validateDocuments()) return;
    if (currentStep === 3 && !selfie) {
      toast({
        title: "Selfie Required",
        description: "Please capture your selfie to continue",
        variant: "destructive"
      });
      return;
    }
    
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Show loading state while fetching KYC data
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
        <div className="flex items-center gap-3 text-white">
          <RefreshCw className="w-8 h-8 animate-spin text-[#E66B2D]" />
          <span className="text-lg">Loading KYC Information...</span>
        </div>
      </div>
    );
  }

  if (kycStatus === 'not_started' || kycStatus === 'pending' || kycStatus === 'approved' || kycStatus === 'rejected') {
    return (
      <div className="min-h-screen bg-[#0D0D0D] p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">KYC Verification</h1>
            <p className="text-[#B3B3B3]">Complete your identity verification to access all platform features</p>
          </div>
          
          <KYCStatusDisplay />

          {(kycStatus === 'pending' || kycStatus === 'approved') && (
            <Card className="vdex-card">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-[#E66B2D]" />
                  Verification Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-[#B3B3B3]">Submitted Date</Label>
                    <p className="text-white">
                      {kycRecord?.submitted_at 
                        ? new Date(kycRecord.submitted_at).toLocaleDateString()
                        : 'Not submitted yet'
                      }
                    </p>
                  </div>
                  <div>
                    <Label className="text-[#B3B3B3]">Reference ID</Label>
                    <p className="text-white font-mono">
                      {kycRecord?.id 
                        ? `KYC-${kycRecord.id.slice(-8).toUpperCase()}`
                        : 'N/A'
                      }
                    </p>
                  </div>
                  <div>
                    <Label className="text-[#B3B3B3]">Document Type</Label>
                    <p className="text-white">
                      {kycRecord?.document_type 
                        ? documentTypes.find(d => d.value === kycRecord.document_type)?.label || kycRecord.document_type
                        : 'Not specified'
                      }
                    </p>
                  </div>
                  <div>
                    <Label className="text-[#B3B3B3]">Processing Time</Label>
                    <p className="text-white">
                      {kycRecord?.review_date 
                        ? `Reviewed on ${new Date(kycRecord.review_date).toLocaleDateString()}`
                        : '1-3 Business Days'
                      }
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D0D0D] p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">KYC Verification</h1>
            <p className="text-[#B3B3B3]">Complete all steps to verify your identity</p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handleSaveProgress}
              disabled={isSaving}
              className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
            >
              {isSaving ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Save Progress
            </Button>
          </div>
        </div>

        {/* Progress Indicator */}
        <Card className="vdex-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className={`flex items-center gap-3 ${index < steps.length - 1 ? 'flex-1' : ''}`}>
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      currentStep >= step.id 
                        ? 'bg-[#E66B2D] text-white' 
                        : 'bg-[rgba(25,25,25,0.5)] text-[#B3B3B3] border border-[rgba(230,107,45,0.2)]'
                    }`}>
                      {currentStep > step.id ? (
                        <CheckCircle className="w-6 h-6" />
                      ) : (
                        step.icon
                      )}
                    </div>
                    <div className="hidden md:block">
                      <h3 className={`font-semibold ${currentStep >= step.id ? 'text-white' : 'text-[#B3B3B3]'}`}>
                        {step.title}
                      </h3>
                      <p className="text-[#B3B3B3] text-sm">{step.description}</p>
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`hidden md:block w-16 h-0.5 mx-4 ${
                      currentStep > step.id ? 'bg-[#E66B2D]' : 'bg-[rgba(25,25,25,0.5)]'
                    }`} />
                  )}
                </div>
              ))}
            </div>
            <div className="md:hidden">
              <Progress value={(currentStep / steps.length) * 100} className="h-2" />
              <p className="text-center text-[#B3B3B3] text-sm mt-2">
                Step {currentStep} of {steps.length}: {steps[currentStep - 1].title}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Step Content */}
        <Card className="vdex-card">
          <CardContent className="p-8">
            <AnimatePresence mode="wait">
              {/* Step 1: Personal Information */}
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <User className="w-16 h-16 text-[#E66B2D] mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-white mb-2">Personal Information</h2>
                    <p className="text-[#B3B3B3]">Please provide your personal details as they appear on your ID</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="firstName" className="text-white">First Name *</Label>
                      <Input
                        id="firstName"
                        value={personalInfo.firstName}
                        onChange={(e) => setPersonalInfo(prev => ({ ...prev, firstName: e.target.value }))}
                        className={`mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white ${
                          errors.firstName ? 'border-red-500' : ''
                        }`}
                        placeholder="John"
                      />
                      {errors.firstName && (
                        <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="middleName" className="text-white">Middle Name</Label>
                      <Input
                        id="middleName"
                        value={personalInfo.middleName}
                        onChange={(e) => setPersonalInfo(prev => ({ ...prev, middleName: e.target.value }))}
                        className="mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white"
                        placeholder="Michael"
                      />
                    </div>

                    <div>
                      <Label htmlFor="lastName" className="text-white">Last Name *</Label>
                      <Input
                        id="lastName"
                        value={personalInfo.lastName}
                        onChange={(e) => setPersonalInfo(prev => ({ ...prev, lastName: e.target.value }))}
                        className={`mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white ${
                          errors.lastName ? 'border-red-500' : ''
                        }`}
                        placeholder="Doe"
                      />
                      {errors.lastName && (
                        <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="dateOfBirth" className="text-white flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Date of Birth *
                      </Label>
                      <Input
                        id="dateOfBirth"
                        type="date"
                        value={personalInfo.dateOfBirth}
                        onChange={(e) => setPersonalInfo(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                        className={`mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white ${
                          errors.dateOfBirth ? 'border-red-500' : ''
                        }`}
                      />
                      {errors.dateOfBirth && (
                        <p className="text-red-500 text-sm mt-1">{errors.dateOfBirth}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="phone" className="text-white flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        Phone Number *
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={personalInfo.phone}
                        onChange={(e) => setPersonalInfo(prev => ({ ...prev, phone: e.target.value }))}
                        className={`mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white ${
                          errors.phone ? 'border-red-500' : ''
                        }`}
                        placeholder="+1 (555) 123-4567"
                      />
                      {errors.phone && (
                        <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="email" className="text-white flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      Email Address *
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={personalInfo.email}
                      onChange={(e) => setPersonalInfo(prev => ({ ...prev, email: e.target.value }))}
                      className={`mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white ${
                        errors.email ? 'border-red-500' : ''
                      }`}
                      placeholder="john.doe@example.com"
                    />
                    {errors.email && (
                      <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="address" className="text-white flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Street Address *
                    </Label>
                    <Textarea
                      id="address"
                      value={personalInfo.address}
                      onChange={(e) => setPersonalInfo(prev => ({ ...prev, address: e.target.value }))}
                      className={`mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white ${
                        errors.address ? 'border-red-500' : ''
                      }`}
                      placeholder="123 Main Street, Apt 4B"
                      rows={3}
                    />
                    {errors.address && (
                      <p className="text-red-500 text-sm mt-1">{errors.address}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="city" className="text-white">City *</Label>
                      <Input
                        id="city"
                        value={personalInfo.city}
                        onChange={(e) => setPersonalInfo(prev => ({ ...prev, city: e.target.value }))}
                        className={`mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white ${
                          errors.city ? 'border-red-500' : ''
                        }`}
                        placeholder="New York"
                      />
                      {errors.city && (
                        <p className="text-red-500 text-sm mt-1">{errors.city}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="state" className="text-white">State/Province *</Label>
                      <Input
                        id="state"
                        value={personalInfo.state}
                        onChange={(e) => setPersonalInfo(prev => ({ ...prev, state: e.target.value }))}
                        className={`mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white ${
                          errors.state ? 'border-red-500' : ''
                        }`}
                        placeholder="NY"
                      />
                      {errors.state && (
                        <p className="text-red-500 text-sm mt-1">{errors.state}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="postalCode" className="text-white">Postal Code *</Label>
                      <Input
                        id="postalCode"
                        value={personalInfo.postalCode}
                        onChange={(e) => setPersonalInfo(prev => ({ ...prev, postalCode: e.target.value }))}
                        className={`mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white ${
                          errors.postalCode ? 'border-red-500' : ''
                        }`}
                        placeholder="10001"
                      />
                      {errors.postalCode && (
                        <p className="text-red-500 text-sm mt-1">{errors.postalCode}</p>
                      )}
                    </div>
                  </div>

                  <Alert className="border-[rgba(230,107,45,0.2)] bg-[rgba(230,107,45,0.1)]">
                    <AlertCircle className="h-4 w-4 text-[#E66B2D]" />
                    <AlertDescription className="text-[#B3B3B3]">
                      Please ensure all information matches exactly with your government-issued ID document.
                    </AlertDescription>
                  </Alert>
                </motion.div>
              )}

              {/* Step 2: Document Upload */}
              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <FileText className="w-16 h-16 text-[#E66B2D] mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-white mb-2">Document Upload</h2>
                    <p className="text-[#B3B3B3]">Upload clear photos of your government-issued ID</p>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <Label className="text-white">Document Type *</Label>
                      <Select value={documentType} onValueChange={setDocumentType}>
                        <SelectTrigger className="mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white">
                          <SelectValue placeholder="Select document type" />
                        </SelectTrigger>
                        <SelectContent className="bg-[rgba(25,25,25,0.95)] border-[rgba(230,107,45,0.2)]">
                          {documentTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value} className="text-white hover:bg-[rgba(230,107,45,0.1)]">
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {documentType && (
                      <div className="space-y-4">
                        {documentTypes.find(d => d.value === documentType)?.sides.map((side) => (
                          <div key={side} className="space-y-3">
                            <Label className="text-white capitalize">
                              {side} of {documentTypes.find(d => d.value === documentType)?.label}
                            </Label>
                            
                            {documents.find(d => d.type === side) ? (
                              <div className="relative">
                                <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg border border-[rgba(230,107,45,0.2)]">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                      <img 
                                        src={documents.find(d => d.type === side)?.preview} 
                                        alt={`${side} preview`}
                                        className="w-16 h-16 object-cover rounded-lg"
                                      />
                                      <div>
                                        <p className="text-white font-semibold">{side} uploaded</p>
                                        <p className="text-[#B3B3B3] text-sm">
                                          {documents.find(d => d.type === side)?.file.name}
                                        </p>
                                      </div>
                                    </div>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => {
                                        setDocuments(prev => prev.filter(d => d.type !== side));
                                      }}
                                      className="text-red-500 hover:text-red-400"
                                    >
                                      <X className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div
                                className="border-2 border-dashed border-[rgba(230,107,45,0.2)] rounded-lg p-8 text-center cursor-pointer hover:border-[rgba(230,107,45,0.4)] transition-colors"
                                onClick={() => document.getElementById(`upload-${side}`)?.click()}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  handleFileUpload(e.dataTransfer.files, side as 'front' | 'back');
                                }}
                                onDragOver={(e) => e.preventDefault()}
                              >
                                <Upload className="w-12 h-12 text-[#B3B3B3] mx-auto mb-4" />
                                <h3 className="text-white font-semibold mb-2">
                                  Drop your {side} document here
                                </h3>
                                <p className="text-[#B3B3B3] text-sm mb-4">
                                  or click to browse files
                                </p>
                                <p className="text-[#B3B3B3] text-xs">
                                  Supports: JPEG, PNG, PDF (Max 10MB)
                                </p>
                                <input
                                  id={`upload-${side}`}
                                  type="file"
                                  accept="image/jpeg,image/jpg,image/png,application/pdf"
                                  className="hidden"
                                  onChange={(e) => handleFileUpload(e.target.files, side as 'front' | 'back')}
                                />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <Alert className="border-[rgba(230,107,45,0.2)] bg-[rgba(230,107,45,0.1)]">
                      <CreditCard className="h-4 w-4 text-[#E66B2D]" />
                      <AlertDescription className="text-[#B3B3B3]">
                        <strong>Document Requirements:</strong>
                        <ul className="list-disc list-inside mt-2 space-y-1">
                          <li>Clear, high-resolution images</li>
                          <li>All text must be clearly readable</li>
                          <li>Document must be valid and not expired</li>
                          <li>No glare or shadows on the document</li>
                        </ul>
                      </AlertDescription>
                    </Alert>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Biometric Verification */}
              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <Camera className="w-16 h-16 text-[#E66B2D] mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-white mb-2">Biometric Verification</h2>
                    <p className="text-[#B3B3B3]">Take a selfie to verify your identity</p>
                  </div>

                  <div className="max-w-md mx-auto space-y-6">
                    {!selfie ? (
                      <div className="space-y-4">
                        <div className="bg-[rgba(25,25,25,0.3)] rounded-lg p-8 border border-[rgba(230,107,45,0.2)]">
                          <div className="w-48 h-48 mx-auto bg-[rgba(25,25,25,0.5)] rounded-full flex items-center justify-center border-2 border-dashed border-[rgba(230,107,45,0.2)]">
                            <Camera className="w-16 h-16 text-[#B3B3B3]" />
                          </div>
                          <div className="text-center mt-4">
                            <h3 className="text-white font-semibold mb-2">Position Your Face</h3>
                            <p className="text-[#B3B3B3] text-sm">
                              Look directly at the camera and ensure your face is well-lit
                            </p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <Button
                            onClick={() => setCameraActive(!cameraActive)}
                            className="w-full vdex-gradient-button text-white"
                          >
                            <Camera className="w-4 h-4 mr-2" />
                            {cameraActive ? 'Stop Camera' : 'Start Camera'}
                          </Button>

                          {cameraActive && (
                            <Button
                              onClick={handleSelfieCapture}
                              className="w-full bg-green-600 hover:bg-green-700 text-white"
                            >
                              Capture Selfie
                            </Button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="bg-[rgba(25,25,25,0.3)] rounded-lg p-4 border border-[rgba(230,107,45,0.2)]">
                          <img 
                            src={selfie} 
                            alt="Captured selfie"
                            className="w-48 h-48 mx-auto rounded-full object-cover"
                          />
                          <div className="text-center mt-4">
                            <h3 className="text-white font-semibold mb-2">Selfie Captured</h3>
                            <p className="text-green-500 text-sm">
                              ✓ Your selfie has been captured successfully
                            </p>
                          </div>
                        </div>

                        <Button
                          onClick={() => setSelfie(null)}
                          variant="outline"
                          className="w-full border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
                        >
                          Retake Selfie
                        </Button>
                      </div>
                    )}

                    <Alert className="border-[rgba(230,107,45,0.2)] bg-[rgba(230,107,45,0.1)]">
                      <Eye className="h-4 w-4 text-[#E66B2D]" />
                      <AlertDescription className="text-[#B3B3B3]">
                        <strong>Selfie Guidelines:</strong>
                        <ul className="list-disc list-inside mt-2 space-y-1">
                          <li>Look directly at the camera</li>
                          <li>Ensure good lighting on your face</li>
                          <li>Remove glasses or hats if possible</li>
                          <li>Keep a neutral expression</li>
                        </ul>
                      </AlertDescription>
                    </Alert>
                  </div>
                </motion.div>
              )}

              {/* Step 4: Review & Submit */}
              {currentStep === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-white mb-2">Review & Submit</h2>
                    <p className="text-[#B3B3B3]">Please review your information before submission</p>
                  </div>

                  <div className="space-y-6">
                    {/* Personal Information Summary */}
                    <Card className="vdex-card">
                      <CardHeader>
                        <CardTitle className="text-white flex items-center gap-2">
                          <User className="w-5 h-5 text-[#E66B2D]" />
                          Personal Information
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-[#B3B3B3]">Full Name</Label>
                          <p className="text-white">
                            {personalInfo.firstName} {personalInfo.middleName} {personalInfo.lastName}
                          </p>
                        </div>
                        <div>
                          <Label className="text-[#B3B3B3]">Date of Birth</Label>
                          <p className="text-white">{new Date(personalInfo.dateOfBirth).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <Label className="text-[#B3B3B3]">Email</Label>
                          <p className="text-white">{personalInfo.email}</p>
                        </div>
                        <div>
                          <Label className="text-[#B3B3B3]">Phone</Label>
                          <p className="text-white">{personalInfo.phone}</p>
                        </div>
                        <div className="md:col-span-2">
                          <Label className="text-[#B3B3B3]">Address</Label>
                          <p className="text-white">
                            {personalInfo.address}, {personalInfo.city}, {personalInfo.state} {personalInfo.postalCode}
                          </p>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Documents Summary */}
                    <Card className="vdex-card">
                      <CardHeader>
                        <CardTitle className="text-white flex items-center gap-2">
                          <FileText className="w-5 h-5 text-[#E66B2D]" />
                          Documents
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <Label className="text-[#B3B3B3]">Document Type</Label>
                            <p className="text-white">
                              {documentTypes.find(d => d.value === documentType)?.label}
                            </p>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            {documents.map((doc) => (
                              <div key={doc.type} className="space-y-2">
                                <Label className="text-[#B3B3B3] capitalize">{doc.type}</Label>
                                <img 
                                  src={doc.preview} 
                                  alt={`${doc.type} document`}
                                  className="w-full h-24 object-cover rounded-lg border border-[rgba(230,107,45,0.2)]"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Selfie Summary */}
                    {selfie && (
                      <Card className="vdex-card">
                        <CardHeader>
                          <CardTitle className="text-white flex items-center gap-2">
                            <Camera className="w-5 h-5 text-[#E66B2D]" />
                            Biometric Verification
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center gap-4">
                            <img 
                              src={selfie} 
                              alt="Selfie verification"
                              className="w-16 h-16 rounded-full object-cover border border-[rgba(230,107,45,0.2)]"
                            />
                            <div>
                              <p className="text-white font-semibold">Selfie Captured</p>
                              <p className="text-green-500 text-sm">✓ Ready for verification</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Terms and Conditions */}
                    <div className="flex items-start space-x-3">
                      <Checkbox 
                        id="terms" 
                        checked={agreedToTerms}
                        onCheckedChange={(checked) => setAgreedToTerms(checked === true)}
                        className="border-[rgba(230,107,45,0.2)] mt-1"
                      />
                      <Label htmlFor="terms" className="text-[#B3B3B3] text-sm">
                        I acknowledge that all information provided is accurate and complete. I understand that 
                        providing false information may result in account suspension. I agree to the{' '}
                        <span className="text-[#E66B2D] cursor-pointer hover:underline">
                          Terms of Service
                        </span>{' '}
                        and{' '}
                        <span className="text-[#E66B2D] cursor-pointer hover:underline">
                          Privacy Policy
                        </span>.
                      </Label>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1}
            className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          {currentStep < 4 ? (
            <Button
              onClick={handleNext}
              className="vdex-gradient-button text-white"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={!agreedToTerms || isSubmitting}
              className="vdex-gradient-button text-white"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  Submit for Verification
                  <CheckCircle className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default KYCPage;

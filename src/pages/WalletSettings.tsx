import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Shield, 
  Key, 
  Smartphone, 
  Eye, 
  EyeOff, 
  Clock, 
  Fingerprint,
  Lock,
  Unlock,
  Globe,
  Bell,
  Palette,
  Monitor,
  Sun,
  Moon,
  Zap,
  Settings,
  Users,
  Download,
  Upload,
  AlertTriangle,
  CheckCircle,
  Info,
  Copy,
  ExternalLink,
  Trash2,
  RotateCcw,
  Database,
  Cloud,
  HardDrive,
  Wifi,
  WifiOff,
  Activity,
  BarChart3,
  TrendingUp,
  Wallet,
  CreditCard,
  DollarSign
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

interface SecuritySettings {
  biometricAuth: boolean;
  pinEnabled: boolean;
  sessionTimeout: string;
  autoLock: boolean;
  deviceAuthorization: boolean;
}

interface AppearanceSettings {
  theme: 'dark' | 'light' | 'auto';
  accentColor: string;
  viewMode: 'grid' | 'list';
  cardsPerRow: number;
  fontSize: 'small' | 'medium' | 'large';
  animations: boolean;
}

interface TransactionSettings {
  defaultGasPrice: 'slow' | 'standard' | 'fast' | 'custom';
  customGasPrice: number;
  slippageTolerance: number;
  transactionDeadline: number;
  mevProtection: boolean;
  confirmations: number;
}

interface NotificationSettings {
  transactionAlerts: boolean;
  priceAlerts: boolean;
  defiAlerts: boolean;
  governanceAlerts: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
}

interface NetworkSettings {
  autoSelectRPC: boolean;
  testnetAccess: boolean;
  chainIdValidation: boolean;
  customRPCs: { [key: string]: string };
}

const WalletSettings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  // Settings state
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    biometricAuth: true,
    pinEnabled: true,
    sessionTimeout: '30',
    autoLock: true,
    deviceAuthorization: true
  });

  const [appearanceSettings, setAppearanceSettings] = useState<AppearanceSettings>({
    theme: 'dark',
    accentColor: '#E66B2D',
    viewMode: 'grid',
    cardsPerRow: 3,
    fontSize: 'medium',
    animations: true
  });

  const [transactionSettings, setTransactionSettings] = useState<TransactionSettings>({
    defaultGasPrice: 'standard',
    customGasPrice: 20,
    slippageTolerance: 0.5,
    transactionDeadline: 20,
    mevProtection: true,
    confirmations: 3
  });

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    transactionAlerts: true,
    priceAlerts: true,
    defiAlerts: true,
    governanceAlerts: false,
    emailNotifications: true,
    pushNotifications: true
  });

  const [networkSettings, setNetworkSettings] = useState<NetworkSettings>({
    autoSelectRPC: true,
    testnetAccess: false,
    chainIdValidation: true,
    customRPCs: {
      ethereum: '',
      polygon: '',
      arbitrum: ''
    }
  });

  const [activeSection, setActiveSection] = useState('security');
  const [showSeedPhrase, setShowSeedPhrase] = useState(false);
  const [securityScore, setSecurityScore] = useState(85);

  // Mock device list
  const [connectedDevices] = useState([
    { id: '1', name: 'iPhone 14 Pro', location: 'New York, NY', lastSeen: '2 minutes ago', current: true },
    { id: '2', name: 'MacBook Pro', location: 'New York, NY', lastSeen: '1 hour ago', current: false },
    { id: '3', name: 'Chrome Browser', location: 'San Francisco, CA', lastSeen: '2 days ago', current: false }
  ]);

  const saveSettings = (section: string) => {
    toast({
      title: "Settings Saved",
      description: `Your ${section} settings have been updated successfully.`
    });
  };

  const resetToDefaults = (section: string) => {
    toast({
      title: "Settings Reset",
      description: `${section} settings have been reset to defaults.`
    });
  };

  const SidebarMenu = () => {
    const menuItems = [
      { id: 'security', label: 'Security', icon: Shield },
      { id: 'appearance', label: 'Appearance', icon: Palette },
      { id: 'transactions', label: 'Transactions', icon: Zap },
      { id: 'notifications', label: 'Notifications', icon: Bell },
      { id: 'networks', label: 'Networks', icon: Globe },
      { id: 'backup', label: 'Backup & Sync', icon: Cloud },
      { id: 'advanced', label: 'Advanced', icon: Settings }
    ];

    return (
      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#E66B2D]" />
            Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <nav className="space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-6 py-3 text-left transition-colors ${
                  activeSection === item.id
                    ? 'bg-[rgba(230,107,45,0.1)] text-[#E66B2D] border-r-2 border-[#E66B2D]'
                    : 'text-[#B3B3B3] hover:bg-[rgba(230,107,45,0.05)] hover:text-white'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </nav>
        </CardContent>
      </Card>
    );
  };

  const SecuritySection = () => (
    <div className="space-y-6">
      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#E66B2D]" />
              Security Overview
            </span>
            <Badge variant="secondary" className="bg-green-500/10 text-green-500">
              Score: {securityScore}/100
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription className="text-[#B3B3B3]">
              Your wallet security is in good shape. Consider enabling all recommended features for maximum protection.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Fingerprint className="w-5 h-5 text-[#E66B2D]" />
            Authentication
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Biometric Authentication</Label>
              <p className="text-sm text-[#B3B3B3]">Use Face ID, Touch ID, or Windows Hello</p>
            </div>
            <Switch
              checked={securitySettings.biometricAuth}
              onCheckedChange={(checked) => 
                setSecuritySettings(prev => ({ ...prev, biometricAuth: checked }))
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">PIN Protection</Label>
              <p className="text-sm text-[#B3B3B3]">Require PIN for wallet access</p>
            </div>
            <Switch
              checked={securitySettings.pinEnabled}
              onCheckedChange={(checked) => 
                setSecuritySettings(prev => ({ ...prev, pinEnabled: checked }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label className="text-white font-medium">Session Timeout</Label>
            <Select 
              value={securitySettings.sessionTimeout} 
              onValueChange={(value) => 
                setSecuritySettings(prev => ({ ...prev, sessionTimeout: value }))
              }
            >
              <SelectTrigger className="bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[rgba(25,25,25,0.95)] border-[rgba(230,107,45,0.2)]">
                <SelectItem value="15" className="text-white">15 minutes</SelectItem>
                <SelectItem value="30" className="text-white">30 minutes</SelectItem>
                <SelectItem value="60" className="text-white">1 hour</SelectItem>
                <SelectItem value="never" className="text-white">Never</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Auto-lock on Minimize</Label>
              <p className="text-sm text-[#B3B3B3]">Lock wallet when app is minimized</p>
            </div>
            <Switch
              checked={securitySettings.autoLock}
              onCheckedChange={(checked) => 
                setSecuritySettings(prev => ({ ...prev, autoLock: checked }))
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Key className="w-5 h-5 text-[#E66B2D]" />
            Private Key Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-[#B3B3B3]">
              Never share your private keys or seed phrase. V-DEX will never ask for this information.
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full justify-start border-[rgba(230,107,45,0.2)] text-white hover:bg-[rgba(230,107,45,0.1)]"
              onClick={() => setShowSeedPhrase(!showSeedPhrase)}
            >
              {showSeedPhrase ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
              {showSeedPhrase ? 'Hide' : 'Show'} Seed Phrase
            </Button>

            {showSeedPhrase && (
              <Card className="bg-[rgba(230,107,45,0.05)] border-[rgba(230,107,45,0.2)]">
                <CardContent className="p-4">
                  <p className="text-[#B3B3B3] text-sm mb-2">Your seed phrase:</p>
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    {['apple', 'brave', 'cherry', 'digital', 'elephant', 'forest', 'garden', 'harmony', 'island', 'jungle', 'kingdom', 'library'].map((word, index) => (
                      <div key={index} className="bg-[rgba(25,25,25,0.5)] p-2 rounded text-white text-center">
                        {index + 1}. {word}
                      </div>
                    ))}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-3 border-[#E66B2D] text-[#E66B2D] hover:bg-[rgba(230,107,45,0.1)]"
                    onClick={() => {
                      navigator.clipboard.writeText('apple brave cherry digital elephant forest garden harmony island jungle kingdom library');
                      toast({ title: "Copied to clipboard", description: "Seed phrase copied securely" });
                    }}
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </Button>
                </CardContent>
              </Card>
            )}

            <Button
              variant="outline"
              className="w-full justify-start border-[rgba(230,107,45,0.2)] text-white hover:bg-[rgba(230,107,45,0.1)]"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Private Key
            </Button>

            <Button
              variant="outline"
              className="w-full justify-start border-[rgba(230,107,45,0.2)] text-white hover:bg-[rgba(230,107,45,0.1)]"
            >
              <Upload className="w-4 h-4 mr-2" />
              Change Password
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-[#E66B2D]" />
            Connected Devices
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {connectedDevices.map((device) => (
            <div key={device.id} className="flex items-center justify-between p-3 bg-[rgba(25,25,25,0.5)] rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${device.current ? 'bg-green-500' : 'bg-gray-500'}`} />
                <div>
                  <p className="text-white font-medium flex items-center gap-2">
                    {device.name}
                    {device.current && <Badge variant="secondary" className="text-xs">Current</Badge>}
                  </p>
                  <p className="text-sm text-[#B3B3B3]">{device.location} • {device.lastSeen}</p>
                </div>
              </div>
              {!device.current && (
                <Button size="sm" variant="outline" className="border-red-500 text-red-500 hover:bg-red-500/10">
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button 
          className="bg-[#E66B2D] hover:bg-[#FF7F3E] text-white"
          onClick={() => saveSettings('security')}
        >
          Save Changes
        </Button>
        <Button 
          variant="outline" 
          className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:bg-[rgba(230,107,45,0.1)]"
          onClick={() => resetToDefaults('security')}
        >
          Reset to Defaults
        </Button>
      </div>
    </div>
  );

  const AppearanceSection = () => (
    <div className="space-y-6">
      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#E66B2D]" />
            Theme & Colors
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label className="text-white font-medium">Theme</Label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'dark', label: 'Dark', icon: Moon },
                { id: 'light', label: 'Light', icon: Sun },
                { id: 'auto', label: 'Auto', icon: Monitor }
              ].map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => setAppearanceSettings(prev => ({ ...prev, theme: theme.id as any }))}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    appearanceSettings.theme === theme.id
                      ? 'border-[#E66B2D] bg-[rgba(230,107,45,0.1)]'
                      : 'border-[rgba(230,107,45,0.2)] hover:border-[rgba(230,107,45,0.4)]'
                  }`}
                >
                  <theme.icon className="w-6 h-6 text-[#E66B2D] mx-auto mb-2" />
                  <p className="text-white text-sm">{theme.label}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-white font-medium">Accent Color</Label>
            <div className="grid grid-cols-6 gap-3">
              {['#E66B2D', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'].map((color) => (
                <button
                  key={color}
                  onClick={() => setAppearanceSettings(prev => ({ ...prev, accentColor: color }))}
                  className={`w-12 h-12 rounded-lg border-2 transition-all ${
                    appearanceSettings.accentColor === color
                      ? 'border-white scale-110'
                      : 'border-gray-600 hover:border-gray-400'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-white font-medium">Font Size</Label>
            <Select 
              value={appearanceSettings.fontSize} 
              onValueChange={(value: any) => 
                setAppearanceSettings(prev => ({ ...prev, fontSize: value }))
              }
            >
              <SelectTrigger className="bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[rgba(25,25,25,0.95)] border-[rgba(230,107,45,0.2)]">
                <SelectItem value="small" className="text-white">Small</SelectItem>
                <SelectItem value="medium" className="text-white">Medium</SelectItem>
                <SelectItem value="large" className="text-white">Large</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Animations</Label>
              <p className="text-sm text-[#B3B3B3]">Enable smooth transitions and effects</p>
            </div>
            <Switch
              checked={appearanceSettings.animations}
              onCheckedChange={(checked) => 
                setAppearanceSettings(prev => ({ ...prev, animations: checked }))
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Monitor className="w-5 h-5 text-[#E66B2D]" />
            Layout Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label className="text-white font-medium">Default View Mode</Label>
            <Select 
              value={appearanceSettings.viewMode} 
              onValueChange={(value: any) => 
                setAppearanceSettings(prev => ({ ...prev, viewMode: value }))
              }
            >
              <SelectTrigger className="bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[rgba(25,25,25,0.95)] border-[rgba(230,107,45,0.2)]">
                <SelectItem value="grid" className="text-white">Grid View</SelectItem>
                <SelectItem value="list" className="text-white">List View</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label className="text-white font-medium">Cards per Row: {appearanceSettings.cardsPerRow}</Label>
            <Slider
              value={[appearanceSettings.cardsPerRow]}
              onValueChange={(value) => 
                setAppearanceSettings(prev => ({ ...prev, cardsPerRow: value[0] }))
              }
              max={4}
              min={1}
              step={1}
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button 
          className="bg-[#E66B2D] hover:bg-[#FF7F3E] text-white"
          onClick={() => saveSettings('appearance')}
        >
          Save Changes
        </Button>
        <Button 
          variant="outline" 
          className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:bg-[rgba(230,107,45,0.1)]"
          onClick={() => resetToDefaults('appearance')}
        >
          Reset to Defaults
        </Button>
      </div>
    </div>
  );

  const TransactionSection = () => (
    <div className="space-y-6">
      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-[#E66B2D]" />
            Gas & Fee Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label className="text-white font-medium">Default Gas Price</Label>
            <Select 
              value={transactionSettings.defaultGasPrice} 
              onValueChange={(value: any) => 
                setTransactionSettings(prev => ({ ...prev, defaultGasPrice: value }))
              }
            >
              <SelectTrigger className="bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[rgba(25,25,25,0.95)] border-[rgba(230,107,45,0.2)]">
                <SelectItem value="slow" className="text-white">Slow (Lower fees)</SelectItem>
                <SelectItem value="standard" className="text-white">Standard (Recommended)</SelectItem>
                <SelectItem value="fast" className="text-white">Fast (Higher fees)</SelectItem>
                <SelectItem value="custom" className="text-white">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {transactionSettings.defaultGasPrice === 'custom' && (
            <div className="space-y-2">
              <Label className="text-white font-medium">Custom Gas Price (Gwei)</Label>
              <Input
                type="number"
                value={transactionSettings.customGasPrice}
                onChange={(e) => 
                  setTransactionSettings(prev => ({ ...prev, customGasPrice: Number(e.target.value) }))
                }
                className="bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white"
              />
            </div>
          )}

          <div className="space-y-3">
            <Label className="text-white font-medium">Slippage Tolerance: {transactionSettings.slippageTolerance}%</Label>
            <Slider
              value={[transactionSettings.slippageTolerance]}
              onValueChange={(value) => 
                setTransactionSettings(prev => ({ ...prev, slippageTolerance: value[0] }))
              }
              max={5}
              min={0.1}
              step={0.1}
              className="w-full"
            />
          </div>

          <div className="space-y-3">
            <Label className="text-white font-medium">Transaction Deadline: {transactionSettings.transactionDeadline} minutes</Label>
            <Slider
              value={[transactionSettings.transactionDeadline]}
              onValueChange={(value) => 
                setTransactionSettings(prev => ({ ...prev, transactionDeadline: value[0] }))
              }
              max={60}
              min={5}
              step={5}
              className="w-full"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">MEV Protection</Label>
              <p className="text-sm text-[#B3B3B3]">Protect against MEV attacks</p>
            </div>
            <Switch
              checked={transactionSettings.mevProtection}
              onCheckedChange={(checked) => 
                setTransactionSettings(prev => ({ ...prev, mevProtection: checked }))
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-[#E66B2D]" />
            Confirmation Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label className="text-white font-medium">Required Confirmations</Label>
            <Select 
              value={transactionSettings.confirmations.toString()} 
              onValueChange={(value) => 
                setTransactionSettings(prev => ({ ...prev, confirmations: Number(value) }))
              }
            >
              <SelectTrigger className="bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[rgba(25,25,25,0.95)] border-[rgba(230,107,45,0.2)]">
                <SelectItem value="1" className="text-white">1 Confirmation (Fast)</SelectItem>
                <SelectItem value="3" className="text-white">3 Confirmations (Standard)</SelectItem>
                <SelectItem value="6" className="text-white">6 Confirmations (Safe)</SelectItem>
                <SelectItem value="12" className="text-white">12 Confirmations (Very Safe)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button 
          className="bg-[#E66B2D] hover:bg-[#FF7F3E] text-white"
          onClick={() => saveSettings('transaction')}
        >
          Save Changes
        </Button>
        <Button 
          variant="outline" 
          className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:bg-[rgba(230,107,45,0.1)]"
          onClick={() => resetToDefaults('transaction')}
        >
          Reset to Defaults
        </Button>
      </div>
    </div>
  );

  const NotificationSection = () => (
    <div className="space-y-6">
      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#E66B2D]" />
            Notification Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Transaction Alerts</Label>
              <p className="text-sm text-[#B3B3B3]">Get notified about transaction status</p>
            </div>
            <Switch
              checked={notificationSettings.transactionAlerts}
              onCheckedChange={(checked) => 
                setNotificationSettings(prev => ({ ...prev, transactionAlerts: checked }))
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Price Alerts</Label>
              <p className="text-sm text-[#B3B3B3]">Notifications for price changes</p>
            </div>
            <Switch
              checked={notificationSettings.priceAlerts}
              onCheckedChange={(checked) => 
                setNotificationSettings(prev => ({ ...prev, priceAlerts: checked }))
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">DeFi Alerts</Label>
              <p className="text-sm text-[#B3B3B3]">Liquidation warnings and yield updates</p>
            </div>
            <Switch
              checked={notificationSettings.defiAlerts}
              onCheckedChange={(checked) => 
                setNotificationSettings(prev => ({ ...prev, defiAlerts: checked }))
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Governance Alerts</Label>
              <p className="text-sm text-[#B3B3B3]">New proposals for your tokens</p>
            </div>
            <Switch
              checked={notificationSettings.governanceAlerts}
              onCheckedChange={(checked) => 
                setNotificationSettings(prev => ({ ...prev, governanceAlerts: checked }))
              }
            />
          </div>

          <Separator className="bg-[rgba(230,107,45,0.2)]" />

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Email Notifications</Label>
              <p className="text-sm text-[#B3B3B3]">Receive alerts via email</p>
            </div>
            <Switch
              checked={notificationSettings.emailNotifications}
              onCheckedChange={(checked) => 
                setNotificationSettings(prev => ({ ...prev, emailNotifications: checked }))
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Push Notifications</Label>
              <p className="text-sm text-[#B3B3B3]">Browser push notifications</p>
            </div>
            <Switch
              checked={notificationSettings.pushNotifications}
              onCheckedChange={(checked) => 
                setNotificationSettings(prev => ({ ...prev, pushNotifications: checked }))
              }
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button 
          className="bg-[#E66B2D] hover:bg-[#FF7F3E] text-white"
          onClick={() => saveSettings('notification')}
        >
          Save Changes
        </Button>
        <Button 
          variant="outline" 
          className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:bg-[rgba(230,107,45,0.1)]"
          onClick={() => resetToDefaults('notification')}
        >
          Reset to Defaults
        </Button>
      </div>
    </div>
  );

  const NetworkSection = () => (
    <div className="space-y-6">
      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#E66B2D]" />
            Network Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Auto-select RPC</Label>
              <p className="text-sm text-[#B3B3B3]">Automatically choose the best RPC endpoint</p>
            </div>
            <Switch
              checked={networkSettings.autoSelectRPC}
              onCheckedChange={(checked) => 
                setNetworkSettings(prev => ({ ...prev, autoSelectRPC: checked }))
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Testnet Access</Label>
              <p className="text-sm text-[#B3B3B3]">Enable testnet networks for development</p>
            </div>
            <Switch
              checked={networkSettings.testnetAccess}
              onCheckedChange={(checked) => 
                setNetworkSettings(prev => ({ ...prev, testnetAccess: checked }))
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Chain ID Validation</Label>
              <p className="text-sm text-[#B3B3B3]">Validate chain IDs for security</p>
            </div>
            <Switch
              checked={networkSettings.chainIdValidation}
              onCheckedChange={(checked) => 
                setNetworkSettings(prev => ({ ...prev, chainIdValidation: checked }))
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Wifi className="w-5 h-5 text-[#E66B2D]" />
            Custom RPC Endpoints
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(networkSettings.customRPCs).map(([network, rpc]) => (
            <div key={network} className="space-y-2">
              <Label className="text-white font-medium capitalize">{network} RPC</Label>
              <Input
                placeholder={`Enter custom ${network} RPC URL`}
                value={rpc}
                onChange={(e) => 
                  setNetworkSettings(prev => ({
                    ...prev,
                    customRPCs: { ...prev.customRPCs, [network]: e.target.value }
                  }))
                }
                className="bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white"
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button 
          className="bg-[#E66B2D] hover:bg-[#FF7F3E] text-white"
          onClick={() => saveSettings('network')}
        >
          Save Changes
        </Button>
        <Button 
          variant="outline" 
          className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:bg-[rgba(230,107,45,0.1)]"
          onClick={() => resetToDefaults('network')}
        >
          Reset to Defaults
        </Button>
      </div>
    </div>
  );

  const BackupSection = () => (
    <div className="space-y-6">
      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Cloud className="w-5 h-5 text-[#E66B2D]" />
            Cloud Backup
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription className="text-[#B3B3B3]">
              Your wallet data is encrypted before being backed up to the cloud. Only you have access to the decryption keys.
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            <Button className="w-full bg-[#E66B2D] hover:bg-[#FF7F3E] text-white">
              <Cloud className="w-4 h-4 mr-2" />
              Backup to Cloud
            </Button>

            <Button variant="outline" className="w-full border-[rgba(230,107,45,0.2)] text-white hover:bg-[rgba(230,107,45,0.1)]">
              <Download className="w-4 h-4 mr-2" />
              Download Local Backup
            </Button>

            <Button variant="outline" className="w-full border-[rgba(230,107,45,0.2)] text-white hover:bg-[rgba(230,107,45,0.1)]">
              <Upload className="w-4 h-4 mr-2" />
              Restore from Backup
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Database className="w-5 h-5 text-[#E66B2D]" />
            Sync Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-[rgba(25,25,25,0.5)] rounded-lg">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-white font-medium">Wallet Settings</p>
                  <p className="text-sm text-[#B3B3B3]">Last synced: 2 minutes ago</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-[rgba(25,25,25,0.5)] rounded-lg">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-white font-medium">Address Book</p>
                  <p className="text-sm text-[#B3B3B3]">Last synced: 5 minutes ago</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-[rgba(25,25,25,0.5)] rounded-lg">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-white font-medium">Transaction History</p>
                  <p className="text-sm text-[#B3B3B3]">Syncing in progress...</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const AdvancedSection = () => (
    <div className="space-y-6">
      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#E66B2D]" />
            AI & Analytics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Portfolio Analysis</Label>
              <p className="text-sm text-[#B3B3B3]">AI-powered portfolio insights</p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Risk Assessment</Label>
              <p className="text-sm text-[#B3B3B3]">Analyze token and DeFi risks</p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Transaction Suggestions</Label>
              <p className="text-sm text-[#B3B3B3]">Smart recommendations for gas optimization</p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>

      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-[#E66B2D]" />
            Social & Privacy
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Public Profile</Label>
              <p className="text-sm text-[#B3B3B3]">Allow others to see your wallet</p>
            </div>
            <Switch />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Copy Trading</Label>
              <p className="text-sm text-[#B3B3B3]">Enable others to copy your trades</p>
            </div>
            <Switch />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-white font-medium">Analytics Sharing</Label>
              <p className="text-sm text-[#B3B3B3]">Share anonymous usage data</p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>

      <Card className="vdex-card border-red-500/20">
        <CardHeader>
          <CardTitle className="text-red-500 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-[#B3B3B3]">
              These actions are irreversible. Please proceed with caution.
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            <Button variant="outline" className="w-full border-red-500 text-red-500 hover:bg-red-500/10">
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset All Settings
            </Button>

            <Button variant="outline" className="w-full border-red-500 text-red-500 hover:bg-red-500/10">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete All Wallets
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'security':
        return <SecuritySection />;
      case 'appearance':
        return <AppearanceSection />;
      case 'transactions':
        return <TransactionSection />;
      case 'notifications':
        return <NotificationSection />;
      case 'networks':
        return <NetworkSection />;
      case 'backup':
        return <BackupSection />;
      case 'advanced':
        return <AdvancedSection />;
      default:
        return <SecuritySection />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Wallet Settings</h1>
          <p className="text-[#B3B3B3]">Customize your V-DEX wallet experience</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <SidebarMenu />
          </div>
          
          <div className="lg:col-span-3">
            {renderActiveSection()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WalletSettings;

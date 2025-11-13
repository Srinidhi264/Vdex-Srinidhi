
import { useState } from 'react';
import { ChevronDown, Download, Smartphone, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useMobileApps } from '@/hooks/useMobileApps';
import { toast } from '@/components/ui/use-toast';

export const MobileAppDropdown = () => {
  const { apps, loading, downloadApp, openApp } = useMobileApps();
  const [downloadingApp, setDownloadingApp] = useState<string | null>(null);

  const handleDownload = async (app: any) => {
    setDownloadingApp(app.id);
    
    try {
      const result = await downloadApp(app);
      
      if (result.success) {
        toast({
          title: "Download Started",
          description: `${app.app_name} for ${app.platform} is downloading...`,
        });
      } else {
        toast({
          title: "Download Failed",
          description: "Unable to download the app. Please try again.",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred while downloading the app.",
        variant: "destructive"
      });
    } finally {
      setDownloadingApp(null);
    }
  };

  const handleOpenApp = (platform: 'android' | 'ios') => {
    openApp(platform);
    toast({
      title: "Opening App",
      description: `Attempting to open V-DEX ${platform === 'android' ? 'Android' : 'iOS'} app...`,
    });
  };

  if (loading) {
    return (
      <Button size="lg" className="button-gradient vdex-button" disabled>
        Loading Apps...
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="lg" className="button-gradient vdex-button">
          Launch V-DEX App
          <ChevronDown className="ml-2 w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64 bg-[#1C1C1E] border-[#2C2C2E]">
        {apps.map((app) => (
          <div key={app.id}>
            <DropdownMenuItem className="flex items-center justify-between p-3 hover:bg-[#2C2C2E] cursor-default">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 icon-gradient rounded-lg flex items-center justify-center">
                  <Smartphone className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="font-medium text-white">
                    {app.platform === 'android' ? 'Android App' : 'iOS App'}
                  </p>
                  <p className="text-xs text-[#8E8E93]">
                    v{app.version} • {app.download_count} downloads
                  </p>
                </div>
              </div>
            </DropdownMenuItem>
            
            <div className="px-3 pb-2 space-y-1">
              <Button
                size="sm"
                variant="outline"
                className="w-full justify-start text-xs border-[#2C2C2E] hover:bg-[#2C2C2E]"
                onClick={() => handleDownload(app)}
                disabled={downloadingApp === app.id}
              >
                <Download className="w-3 h-3 mr-2" />
                {downloadingApp === app.id ? 'Downloading...' : 'Download & Install'}
              </Button>
              
              <Button
                size="sm"
                variant="ghost"
                className="w-full justify-start text-xs hover:bg-[#2C2C2E]"
                onClick={() => handleOpenApp(app.platform)}
              >
                <ExternalLink className="w-3 h-3 mr-2" />
                Open if Installed
              </Button>
            </div>
            
            {apps.indexOf(app) < apps.length - 1 && (
              <DropdownMenuSeparator className="bg-[#2C2C2E]" />
            )}
          </div>
        ))}
        
        {apps.length === 0 && (
          <DropdownMenuItem className="text-center text-[#8E8E93] cursor-default">
            No mobile apps available
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

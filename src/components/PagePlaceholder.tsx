import { useLocation } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Construction } from 'lucide-react';

interface PagePlaceholderProps {
  title?: string;
  description?: string;
}

export const PagePlaceholder = ({ title, description }: PagePlaceholderProps) => {
  const location = useLocation();
  
  const pageTitle = title || `${location.pathname.replace('/', '').replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())} Page`;
  const pageDescription = description || `This is the ${pageTitle.toLowerCase()} - coming soon!`;

  return (
    <div className="min-h-screen bg-[#0D0D0D] p-6">
      <div className="max-w-4xl mx-auto">
        <Card className="vdex-card">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Construction className="w-16 h-16 text-[#E66B2D]" />
            </div>
            <CardTitle className="text-2xl text-white">
              {pageTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-[#B3B3B3] mb-6">
              {pageDescription}
            </p>
            <div className="space-y-2 text-sm text-[#666]">
              <p><strong>Current Route:</strong> {location.pathname}</p>
              <p><strong>Status:</strong> Under Development</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

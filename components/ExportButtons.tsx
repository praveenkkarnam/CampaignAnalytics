'use client';

import { Button } from '@/components/ui/button';
import { Download, FileText, Presentation } from 'lucide-react';
import { exportToPDF, exportToPPT } from '@/lib/export';
import { Campaign, CampaignSummary } from '@/types/campaign';

interface Props {
  summary: CampaignSummary;
  campaigns: Campaign[];
  channelPerformance: any[];
}

export function ExportButtons({ summary, campaigns, channelPerformance }: Props) {
  const handlePDFExport = () => {
    exportToPDF(summary, campaigns, channelPerformance);
  };

  const handlePPTExport = () => {
    exportToPPT(summary, campaigns, channelPerformance);
  };

  return (
    <div className="flex gap-2">
      <Button onClick={handlePDFExport} variant="outline">
        <FileText className="w-4 h-4 mr-2" />
        Export PDF
      </Button>
      <Button onClick={handlePPTExport} variant="outline">
        <Presentation className="w-4 h-4 mr-2" />
        Export PPT
      </Button>
    </div>
  );
}

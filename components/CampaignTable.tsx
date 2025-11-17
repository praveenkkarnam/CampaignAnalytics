'use client';

import { Campaign } from '@/types/campaign';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getChannelDisplayName, formatCurrency } from '@/lib/analytics';

interface Props {
  campaigns: Campaign[];
  title?: string;
}

export function CampaignTable({ campaigns, title = 'All Campaigns' }: Props) {
  const getStatusColor = (status: Campaign['status']) => {
    switch (status) {
      case 'active':
        return 'bg-green-500';
      case 'paused':
        return 'bg-yellow-500';
      case 'completed':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2 font-medium">Campaign</th>
                <th className="text-left p-2 font-medium">Channel</th>
                <th className="text-left p-2 font-medium">Status</th>
                <th className="text-right p-2 font-medium">Spend</th>
                <th className="text-right p-2 font-medium">Leads</th>
                <th className="text-right p-2 font-medium">Conversions</th>
                <th className="text-right p-2 font-medium">CPL</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((campaign) => {
                const cpl = campaign.metrics.leads > 0
                  ? campaign.metrics.spend / campaign.metrics.leads
                  : 0;

                return (
                  <tr key={campaign.id} className="border-b hover:bg-muted/50">
                    <td className="p-2">
                      <div className="font-medium">{campaign.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {campaign.startDate} to {campaign.endDate}
                      </div>
                    </td>
                    <td className="p-2">
                      <Badge variant="outline">
                        {getChannelDisplayName(campaign.channel)}
                      </Badge>
                    </td>
                    <td className="p-2">
                      <Badge className={getStatusColor(campaign.status)}>
                        {campaign.status}
                      </Badge>
                    </td>
                    <td className="text-right p-2">{formatCurrency(campaign.metrics.spend)}</td>
                    <td className="text-right p-2">{campaign.metrics.leads.toLocaleString()}</td>
                    <td className="text-right p-2">{campaign.metrics.conversions.toLocaleString()}</td>
                    <td className="text-right p-2">{formatCurrency(cpl)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

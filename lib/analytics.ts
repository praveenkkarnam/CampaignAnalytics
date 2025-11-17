import { Campaign, CampaignSummary, ChannelType } from '@/types/campaign';

export function calculateCampaignSummary(campaigns: Campaign[]): CampaignSummary {
  const totalCampaigns = campaigns.length;
  const totalSpend = campaigns.reduce((sum, c) => sum + c.metrics.spend, 0);
  const totalLeads = campaigns.reduce((sum, c) => sum + c.metrics.leads, 0);
  const totalConversions = campaigns.reduce((sum, c) => sum + c.metrics.conversions, 0);

  const avgCPL = totalLeads > 0 ? totalSpend / totalLeads : 0;
  const totalClicks = campaigns.reduce((sum, c) => sum + c.metrics.clicks, 0);
  const avgConversionRate = totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0;

  // Group by channel
  const channelMap = new Map<ChannelType, { count: number; spend: number; leads: number }>();

  campaigns.forEach((campaign) => {
    const existing = channelMap.get(campaign.channel) || { count: 0, spend: 0, leads: 0 };
    channelMap.set(campaign.channel, {
      count: existing.count + 1,
      spend: existing.spend + campaign.metrics.spend,
      leads: existing.leads + campaign.metrics.leads,
    });
  });

  const channelBreakdown = Array.from(channelMap.entries()).map(([channel, data]) => ({
    channel,
    ...data,
  }));

  return {
    totalCampaigns,
    totalSpend,
    totalLeads,
    totalConversions,
    avgCPL,
    avgConversionRate,
    channelBreakdown,
  };
}

export function getChannelPerformance(campaigns: Campaign[]) {
  const channelMap = new Map<ChannelType, {
    campaigns: number;
    spend: number;
    impressions: number;
    clicks: number;
    conversions: number;
    leads: number;
    ctr: number;
    cpl: number;
    conversionRate: number;
  }>();

  campaigns.forEach((campaign) => {
    const existing = channelMap.get(campaign.channel) || {
      campaigns: 0,
      spend: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      leads: 0,
      ctr: 0,
      cpl: 0,
      conversionRate: 0,
    };

    const metrics = campaign.metrics;
    channelMap.set(campaign.channel, {
      campaigns: existing.campaigns + 1,
      spend: existing.spend + metrics.spend,
      impressions: existing.impressions + metrics.impressions,
      clicks: existing.clicks + metrics.clicks,
      conversions: existing.conversions + metrics.conversions,
      leads: existing.leads + metrics.leads,
      ctr: 0, // Will calculate after
      cpl: 0,
      conversionRate: 0,
    });
  });

  // Calculate derived metrics
  channelMap.forEach((data, channel) => {
    data.ctr = data.impressions > 0 ? (data.clicks / data.impressions) * 100 : 0;
    data.cpl = data.leads > 0 ? data.spend / data.leads : 0;
    data.conversionRate = data.clicks > 0 ? (data.conversions / data.clicks) * 100 : 0;
  });

  return Array.from(channelMap.entries()).map(([channel, data]) => ({
    channel,
    ...data,
  }));
}

export function getTopPerformingCampaigns(campaigns: Campaign[], metric: 'leads' | 'conversions' | 'cpl' | 'roas', limit = 5) {
  const sorted = [...campaigns].sort((a, b) => {
    switch (metric) {
      case 'leads':
        return b.metrics.leads - a.metrics.leads;
      case 'conversions':
        return b.metrics.conversions - a.metrics.conversions;
      case 'cpl': {
        const cplA = a.metrics.leads > 0 ? a.metrics.spend / a.metrics.leads : Infinity;
        const cplB = b.metrics.leads > 0 ? b.metrics.spend / b.metrics.leads : Infinity;
        return cplA - cplB; // Lower is better
      }
      default:
        return 0;
    }
  });

  return sorted.slice(0, limit);
}

export function getCampaignTrends(campaigns: Campaign[], groupBy: 'day' | 'week' | 'month') {
  // Group campaigns by date
  const trendsMap = new Map<string, {
    spend: number;
    leads: number;
    conversions: number;
    clicks: number;
  }>();

  campaigns.forEach((campaign) => {
    const date = new Date(campaign.startDate);
    let key: string;

    switch (groupBy) {
      case 'day':
        key = date.toISOString().split('T')[0];
        break;
      case 'week': {
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        key = weekStart.toISOString().split('T')[0];
        break;
      }
      case 'month':
        key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        break;
    }

    const existing = trendsMap.get(key) || {
      spend: 0,
      leads: 0,
      conversions: 0,
      clicks: 0,
    };

    trendsMap.set(key, {
      spend: existing.spend + campaign.metrics.spend,
      leads: existing.leads + campaign.metrics.leads,
      conversions: existing.conversions + campaign.metrics.conversions,
      clicks: existing.clicks + campaign.metrics.clicks,
    });
  });

  return Array.from(trendsMap.entries())
    .map(([date, data]) => ({
      date,
      ...data,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

export function formatPercentage(num: number): string {
  return `${num.toFixed(2)}%`;
}

export function getChannelDisplayName(channel: ChannelType): string {
  const names: Record<ChannelType, string> = {
    'paid-search-google': 'Google Ads',
    'paid-search-bing': 'Bing Ads',
    'content-syndication': 'Content Syndication',
    'webinar': 'Webinar',
    'paid-social-linkedin': 'LinkedIn Ads',
    'paid-social-meta': 'Meta Ads',
    'email': 'Email Marketing',
  };
  return names[channel];
}

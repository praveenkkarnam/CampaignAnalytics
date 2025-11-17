export type ChannelType =
  | 'paid-search-google'
  | 'paid-search-bing'
  | 'content-syndication'
  | 'webinar'
  | 'paid-social-linkedin'
  | 'paid-social-meta'
  | 'email';

export interface BaseCampaignMetrics {
  impressions: number;
  clicks: number;
  spend: number;
  conversions: number;
  leads: number;
}

export interface PaidSearchMetrics extends BaseCampaignMetrics {
  ctr: number; // Click-through rate
  cpc: number; // Cost per click
  cpl: number; // Cost per lead
  qualityScore?: number;
  avgPosition?: number;
  searchImpressionShare?: number;
}

export interface ContentSyndicationMetrics extends BaseCampaignMetrics {
  downloads: number;
  assetViews: number;
  engagementRate: number;
  cpa: number; // Cost per acquisition
  mqls: number; // Marketing qualified leads
}

export interface WebinarMetrics extends BaseCampaignMetrics {
  registrations: number;
  attendees: number;
  attendanceRate: number;
  avgWatchTime: number; // in minutes
  engagementScore: number;
  noShows: number;
}

export interface PaidSocialMetrics extends BaseCampaignMetrics {
  reach: number;
  engagement: number;
  engagementRate: number;
  shares: number;
  comments: number;
  videoViews?: number;
  cpe: number; // Cost per engagement
}

export interface EmailMetrics extends BaseCampaignMetrics {
  sent: number;
  delivered: number;
  opens: number;
  openRate: number;
  clickRate: number;
  bounceRate: number;
  unsubscribes: number;
}

export type CampaignMetrics =
  | PaidSearchMetrics
  | ContentSyndicationMetrics
  | WebinarMetrics
  | PaidSocialMetrics
  | EmailMetrics;

export interface Campaign {
  id: string;
  name: string;
  channel: ChannelType;
  startDate: string;
  endDate: string;
  status: 'active' | 'paused' | 'completed' | 'draft';
  budget: number;
  metrics: CampaignMetrics;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignSummary {
  totalCampaigns: number;
  totalSpend: number;
  totalLeads: number;
  totalConversions: number;
  avgCPL: number;
  avgConversionRate: number;
  channelBreakdown: {
    channel: ChannelType;
    count: number;
    spend: number;
    leads: number;
  }[];
}

export interface DateRangeFilter {
  startDate?: string;
  endDate?: string;
}

export interface CampaignFilters extends DateRangeFilter {
  channels?: ChannelType[];
  status?: Campaign['status'][];
  search?: string;
}

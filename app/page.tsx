'use client';

import { useEffect, useState } from 'react';
import { Campaign, CampaignSummary } from '@/types/campaign';
import { getChannelPerformance } from '@/lib/analytics';
import { MetricCard } from '@/components/MetricCard';
import { ChatInterface } from '@/components/ChatInterface';
import { CampaignTable } from '@/components/CampaignTable';
import { ExportButtons } from '@/components/ExportButtons';
import { ChannelPerformanceChart } from '@/components/charts/ChannelPerformanceChart';
import { CPLComparisonChart } from '@/components/charts/CPLComparisonChart';
import { SpendDistributionChart } from '@/components/charts/SpendDistributionChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DollarSign,
  Users,
  TrendingUp,
  Target,
  BarChart3,
  MessageSquare,
} from 'lucide-react';

export default function DashboardPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [summary, setSummary] = useState<CampaignSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat'>('dashboard');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [campaignsRes, summaryRes] = await Promise.all([
        fetch('/api/campaigns'),
        fetch('/api/analytics/summary'),
      ]);

      const campaignsData = await campaignsRes.json();
      const summaryData = await summaryRes.json();

      setCampaigns(campaignsData.campaigns);
      setSummary(summaryData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading campaign data...</p>
        </div>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-muted-foreground">No campaign data available</p>
        </div>
      </div>
    );
  }

  const channelPerformance = getChannelPerformance(campaigns);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Campaign Analytics</h1>
              <p className="text-sm text-muted-foreground mt-1">
                AI-Powered B2B Marketing Intelligence
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'dashboard'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('chat')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'chat'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                AI Assistant
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        {activeTab === 'dashboard' ? (
          <>
            {/* Metrics Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <MetricCard
                title="Total Spend"
                value={`$${summary.totalSpend.toLocaleString()}`}
                icon={DollarSign}
                description="Across all campaigns"
              />
              <MetricCard
                title="Total Leads"
                value={summary.totalLeads.toLocaleString()}
                icon={Users}
                description={`From ${summary.totalCampaigns} campaigns`}
              />
              <MetricCard
                title="Avg Cost Per Lead"
                value={`$${summary.avgCPL.toFixed(2)}`}
                icon={Target}
                description="Across all channels"
              />
              <MetricCard
                title="Avg Conv. Rate"
                value={`${summary.avgConversionRate.toFixed(2)}%`}
                icon={TrendingUp}
                description="Click to conversion"
              />
            </div>

            {/* Export Buttons */}
            <div className="flex justify-end mb-6">
              <ExportButtons
                summary={summary}
                campaigns={campaigns}
                channelPerformance={channelPerformance}
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle>Channel Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <ChannelPerformanceChart data={channelPerformance} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Spend Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <SpendDistributionChart data={channelPerformance} />
                </CardContent>
              </Card>
            </div>

            <div className="mb-8">
              <Card>
                <CardHeader>
                  <CardTitle>CPL & Conversion Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <CPLComparisonChart data={channelPerformance} />
                </CardContent>
              </Card>
            </div>

            {/* Campaign Table */}
            <CampaignTable
              campaigns={campaigns.slice(0, 20)}
              title="Recent Campaigns"
            />
          </>
        ) : (
          <div className="max-w-4xl mx-auto">
            <ChatInterface />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="container mx-auto px-6 py-4">
          <p className="text-center text-sm text-muted-foreground">
            Campaign Analytics &copy; 2024 - Powered by AI
          </p>
        </div>
      </footer>
    </div>
  );
}

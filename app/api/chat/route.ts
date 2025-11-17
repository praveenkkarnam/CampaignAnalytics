import { NextRequest, NextResponse } from 'next/server';
import { getAllCampaigns, searchCampaigns } from '@/lib/db';
import { generateCampaignInsights, ChatMessage } from '@/lib/ai-agent';
import { CampaignFilters } from '@/types/campaign';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, history, filters } = body as {
      query: string;
      history?: ChatMessage[];
      filters?: CampaignFilters;
    };

    // Get campaigns based on filters
    let campaigns;
    if (filters && (filters.channels || filters.status || filters.search || filters.startDate || filters.endDate)) {
      campaigns = searchCampaigns(filters);
    } else {
      campaigns = getAllCampaigns();
    }

    // Generate insights using Claude
    const response = await generateCampaignInsights(query, campaigns, history || []);

    return NextResponse.json({ response, campaignCount: campaigns.length });
  } catch (error) {
    console.error('Error in chat endpoint:', error);
    return NextResponse.json(
      { error: 'Failed to process chat request' },
      { status: 500 }
    );
  }
}

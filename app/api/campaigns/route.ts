import { NextRequest, NextResponse } from 'next/server';
import { getAllCampaigns, searchCampaigns, createCampaign } from '@/lib/db';
import { Campaign, CampaignFilters } from '@/types/campaign';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Check if there are any filters
    const channels = searchParams.get('channels')?.split(',') as any[];
    const status = searchParams.get('status')?.split(',');
    const search = searchParams.get('search') || undefined;
    const startDate = searchParams.get('startDate') || undefined;
    const endDate = searchParams.get('endDate') || undefined;

    let campaigns: Campaign[];

    if (channels || status || search || startDate || endDate) {
      campaigns = searchCampaigns({
        channels,
        status,
        search,
        startDate,
        endDate,
      });
    } else {
      campaigns = getAllCampaigns();
    }

    return NextResponse.json({ campaigns });
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    return NextResponse.json(
      { error: 'Failed to fetch campaigns' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const campaign: Campaign = await request.json();
    createCampaign(campaign);
    return NextResponse.json({ success: true, campaign });
  } catch (error) {
    console.error('Error creating campaign:', error);
    return NextResponse.json(
      { error: 'Failed to create campaign' },
      { status: 500 }
    );
  }
}

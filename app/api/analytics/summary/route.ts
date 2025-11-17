import { NextResponse } from 'next/server';
import { getAllCampaigns } from '@/lib/db';
import { calculateCampaignSummary } from '@/lib/analytics';

export async function GET() {
  try {
    const campaigns = getAllCampaigns();
    const summary = calculateCampaignSummary(campaigns);
    return NextResponse.json(summary);
  } catch (error) {
    console.error('Error calculating summary:', error);
    return NextResponse.json(
      { error: 'Failed to calculate summary' },
      { status: 500 }
    );
  }
}

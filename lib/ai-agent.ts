import Anthropic from '@anthropic-ai/sdk';
import { Campaign } from '@/types/campaign';
import { calculateCampaignSummary, getChannelPerformance, getTopPerformingCampaigns } from './analytics';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function generateCampaignInsights(
  query: string,
  campaigns: Campaign[],
  conversationHistory: ChatMessage[] = []
): Promise<string> {
  // Prepare context about campaigns
  const summary = calculateCampaignSummary(campaigns);
  const channelPerformance = getChannelPerformance(campaigns);
  const topCampaigns = getTopPerformingCampaigns(campaigns, 'leads', 10);

  const context = `
You are an expert B2B marketing analytics assistant. You help marketers understand their campaign performance across multiple channels.

CURRENT CAMPAIGN DATA:
- Total Campaigns: ${summary.totalCampaigns}
- Total Spend: $${summary.totalSpend.toLocaleString()}
- Total Leads: ${summary.totalLeads.toLocaleString()}
- Total Conversions: ${summary.totalConversions.toLocaleString()}
- Average CPL: $${summary.avgCPL.toFixed(2)}
- Average Conversion Rate: ${summary.avgConversionRate.toFixed(2)}%

CHANNEL BREAKDOWN:
${channelPerformance.map(cp => `
- ${cp.channel}: ${cp.campaigns} campaigns, $${cp.spend.toLocaleString()} spend, ${cp.leads} leads, CPL: $${cp.cpl.toFixed(2)}
`).join('')}

TOP PERFORMING CAMPAIGNS (by leads):
${topCampaigns.map((c, i) => `
${i + 1}. ${c.name} (${c.channel})
   - Leads: ${c.metrics.leads}
   - Conversions: ${c.metrics.conversions}
   - Spend: $${c.metrics.spend.toLocaleString()}
   - CPL: $${(c.metrics.spend / c.metrics.leads).toFixed(2)}
`).join('')}

AVAILABLE CHANNELS:
- Paid Search (Google, Bing): Metrics include CTR, CPC, Quality Score, Impression Share
- Content Syndication: Metrics include Downloads, Asset Views, MQLs, Engagement Rate
- Webinar: Metrics include Registrations, Attendees, Attendance Rate, Avg Watch Time
- Paid Social (LinkedIn, Meta): Metrics include Reach, Engagement, Shares, Video Views
- Email: Metrics include Open Rate, Click Rate, Bounce Rate, Unsubscribes

Please provide helpful, data-driven insights based on the user's question. Use specific numbers from the data.
Be concise but thorough. If the user asks for comparisons, trends, or recommendations, provide actionable insights.
`;

  const messages: Anthropic.MessageParam[] = [
    ...conversationHistory.map(msg => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content
    })),
    {
      role: 'user',
      content: query
    }
  ];

  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      system: context,
      messages: messages,
    });

    const textContent = response.content.find(block => block.type === 'text');
    return textContent && 'text' in textContent ? textContent.text : 'I apologize, but I could not generate a response.';
  } catch (error) {
    console.error('Error calling Claude API:', error);
    return 'I apologize, but I encountered an error processing your request. Please make sure the ANTHROPIC_API_KEY environment variable is set.';
  }
}

export async function generateCampaignRecommendations(campaigns: Campaign[]): Promise<string> {
  const summary = calculateCampaignSummary(campaigns);
  const channelPerformance = getChannelPerformance(campaigns);

  const prompt = `
Based on the following B2B campaign performance data, provide 3-5 actionable recommendations to improve overall campaign ROI:

Total Spend: $${summary.totalSpend.toLocaleString()}
Total Leads: ${summary.totalLeads.toLocaleString()}
Average CPL: $${summary.avgCPL.toFixed(2)}

Channel Performance:
${channelPerformance.map(cp => `
- ${cp.channel}: CPL $${cp.cpl.toFixed(2)}, Conversion Rate: ${cp.conversionRate.toFixed(2)}%, CTR: ${cp.ctr.toFixed(2)}%
`).join('')}

Provide specific, actionable recommendations.
`;

  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: prompt
      }],
    });

    const textContent = response.content.find(block => block.type === 'text');
    return textContent && 'text' in textContent ? textContent.text : 'Unable to generate recommendations.';
  } catch (error) {
    console.error('Error generating recommendations:', error);
    return 'Unable to generate recommendations at this time.';
  }
}

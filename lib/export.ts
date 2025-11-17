import jsPDF from 'jspdf';
import PptxGenJS from 'pptxgenjs';
import { Campaign, CampaignSummary } from '@/types/campaign';
import { formatCurrency, formatNumber, getChannelDisplayName } from './analytics';

export function exportToPDF(
  summary: CampaignSummary,
  campaigns: Campaign[],
  channelPerformance: any[]
) {
  const doc = new jsPDF();
  let yPos = 20;

  // Title
  doc.setFontSize(20);
  doc.text('Campaign Analytics Report', 20, yPos);
  yPos += 15;

  // Date
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, yPos);
  yPos += 15;

  // Executive Summary
  doc.setFontSize(16);
  doc.text('Executive Summary', 20, yPos);
  yPos += 10;

  doc.setFontSize(11);
  const summaryData = [
    `Total Campaigns: ${summary.totalCampaigns}`,
    `Total Spend: ${formatCurrency(summary.totalSpend)}`,
    `Total Leads: ${formatNumber(summary.totalLeads)}`,
    `Total Conversions: ${formatNumber(summary.totalConversions)}`,
    `Average CPL: ${formatCurrency(summary.avgCPL)}`,
    `Average Conversion Rate: ${summary.avgConversionRate.toFixed(2)}%`,
  ];

  summaryData.forEach((line) => {
    doc.text(line, 20, yPos);
    yPos += 7;
  });

  yPos += 10;

  // Channel Performance
  doc.setFontSize(16);
  doc.text('Channel Performance', 20, yPos);
  yPos += 10;

  doc.setFontSize(10);
  channelPerformance.forEach((channel) => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFontSize(12);
    doc.text(getChannelDisplayName(channel.channel), 20, yPos);
    yPos += 7;

    doc.setFontSize(10);
    doc.text(`  Campaigns: ${channel.campaigns}`, 25, yPos);
    yPos += 6;
    doc.text(`  Spend: ${formatCurrency(channel.spend)}`, 25, yPos);
    yPos += 6;
    doc.text(`  Leads: ${formatNumber(channel.leads)}`, 25, yPos);
    yPos += 6;
    doc.text(`  CPL: ${formatCurrency(channel.cpl)}`, 25, yPos);
    yPos += 6;
    doc.text(`  Conversion Rate: ${channel.conversionRate.toFixed(2)}%`, 25, yPos);
    yPos += 10;
  });

  // Top Campaigns
  if (yPos > 200) {
    doc.addPage();
    yPos = 20;
  }

  doc.setFontSize(16);
  doc.text('Top Performing Campaigns', 20, yPos);
  yPos += 10;

  const topCampaigns = campaigns
    .sort((a, b) => b.metrics.leads - a.metrics.leads)
    .slice(0, 10);

  topCampaigns.forEach((campaign, index) => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFontSize(11);
    doc.text(`${index + 1}. ${campaign.name}`, 20, yPos);
    yPos += 6;

    doc.setFontSize(9);
    doc.text(`   Channel: ${getChannelDisplayName(campaign.channel)}`, 25, yPos);
    yPos += 5;
    doc.text(`   Leads: ${formatNumber(campaign.metrics.leads)} | Conversions: ${formatNumber(campaign.metrics.conversions)}`, 25, yPos);
    yPos += 5;
    doc.text(`   Spend: ${formatCurrency(campaign.metrics.spend)} | CPL: ${formatCurrency(campaign.metrics.spend / campaign.metrics.leads)}`, 25, yPos);
    yPos += 8;
  });

  doc.save('campaign-analytics-report.pdf');
}

export function exportToPPT(
  summary: CampaignSummary,
  campaigns: Campaign[],
  channelPerformance: any[]
) {
  const pptx = new PptxGenJS();

  // Slide 1: Title
  const slide1 = pptx.addSlide();
  slide1.background = { color: '1F2937' };
  slide1.addText('Campaign Analytics Report', {
    x: 0.5,
    y: 2.0,
    w: '90%',
    h: 1.0,
    fontSize: 44,
    bold: true,
    color: 'FFFFFF',
    align: 'center',
  });
  slide1.addText(new Date().toLocaleDateString(), {
    x: 0.5,
    y: 3.5,
    w: '90%',
    fontSize: 18,
    color: 'E5E7EB',
    align: 'center',
  });

  // Slide 2: Executive Summary
  const slide2 = pptx.addSlide();
  slide2.addText('Executive Summary', {
    x: 0.5,
    y: 0.5,
    fontSize: 32,
    bold: true,
    color: '1F2937',
  });

  const summaryRows = [
    ['Metric', 'Value'],
    ['Total Campaigns', summary.totalCampaigns.toString()],
    ['Total Spend', formatCurrency(summary.totalSpend)],
    ['Total Leads', formatNumber(summary.totalLeads)],
    ['Total Conversions', formatNumber(summary.totalConversions)],
    ['Average CPL', formatCurrency(summary.avgCPL)],
    ['Avg Conversion Rate', `${summary.avgConversionRate.toFixed(2)}%`],
  ];

  slide2.addTable(summaryRows, {
    x: 0.5,
    y: 1.5,
    w: 9.0,
    fontSize: 14,
    border: { pt: 1, color: 'CFCFCF' },
    fill: { color: 'F3F4F6' },
    color: '1F2937',
    rowH: 0.5,
  });

  // Slide 3: Channel Performance
  const slide3 = pptx.addSlide();
  slide3.addText('Channel Performance', {
    x: 0.5,
    y: 0.5,
    fontSize: 32,
    bold: true,
    color: '1F2937',
  });

  const channelRows = [
    ['Channel', 'Campaigns', 'Spend', 'Leads', 'CPL', 'Conv Rate'],
    ...channelPerformance.map((ch) => [
      getChannelDisplayName(ch.channel),
      ch.campaigns.toString(),
      formatCurrency(ch.spend),
      formatNumber(ch.leads),
      formatCurrency(ch.cpl),
      `${ch.conversionRate.toFixed(2)}%`,
    ]),
  ];

  slide3.addTable(channelRows, {
    x: 0.3,
    y: 1.5,
    w: 9.4,
    fontSize: 11,
    border: { pt: 1, color: 'CFCFCF' },
    fill: { color: 'F3F4F6' },
    color: '1F2937',
    rowH: 0.4,
  });

  // Slide 4: Top Campaigns
  const slide4 = pptx.addSlide();
  slide4.addText('Top 10 Performing Campaigns', {
    x: 0.5,
    y: 0.5,
    fontSize: 32,
    bold: true,
    color: '1F2937',
  });

  const topCampaigns = campaigns
    .sort((a, b) => b.metrics.leads - a.metrics.leads)
    .slice(0, 10);

  const campaignRows = [
    ['Campaign', 'Channel', 'Leads', 'Spend', 'CPL'],
    ...topCampaigns.map((c) => [
      c.name,
      getChannelDisplayName(c.channel),
      formatNumber(c.metrics.leads),
      formatCurrency(c.metrics.spend),
      formatCurrency(c.metrics.spend / c.metrics.leads),
    ]),
  ];

  slide4.addTable(campaignRows, {
    x: 0.3,
    y: 1.5,
    w: 9.4,
    fontSize: 10,
    border: { pt: 1, color: 'CFCFCF' },
    fill: { color: 'F3F4F6' },
    color: '1F2937',
    rowH: 0.35,
  });

  pptx.writeFile({ fileName: 'campaign-analytics-report.pptx' });
}

'use client';

import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { getChannelDisplayName } from '@/lib/analytics';

ChartJS.register(ArcElement, Tooltip, Legend);

interface ChannelData {
  channel: string;
  spend: number;
}

interface Props {
  data: ChannelData[];
}

const COLORS = [
  'rgba(59, 130, 246, 0.8)',
  'rgba(16, 185, 129, 0.8)',
  'rgba(251, 146, 60, 0.8)',
  'rgba(139, 92, 246, 0.8)',
  'rgba(236, 72, 153, 0.8)',
  'rgba(234, 179, 8, 0.8)',
  'rgba(239, 68, 68, 0.8)',
];

export function SpendDistributionChart({ data }: Props) {
  const chartData = {
    labels: data.map(d => getChannelDisplayName(d.channel as any)),
    datasets: [
      {
        label: 'Spend',
        data: data.map(d => d.spend),
        backgroundColor: COLORS,
        borderColor: COLORS.map(c => c.replace('0.8', '1')),
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right' as const,
      },
      title: {
        display: true,
        text: 'Spend Distribution by Channel',
        font: {
          size: 16,
        },
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            const label = context.label || '';
            const value = context.parsed || 0;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: $${value.toLocaleString()} (${percentage}%)`;
          }
        }
      }
    },
  };

  return (
    <div className="h-[400px]">
      <Doughnut data={chartData} options={options} />
    </div>
  );
}

'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { ClassName, ScreeningResult } from '@/lib/types';
import { CLASS_NAMES } from '@/lib/constants';

const CLASS_COLORS: Record<ClassName, string> = {
  Normal: 'hsl(158 42% 38%)',
  Chickenpox: 'hsl(36 78% 52%)',
  Measles: 'hsl(36 78% 52%)',
  Monkeypox: 'hsl(14 78% 58%)',
};

function formatScore(v: number) {
  return `${(v * 100).toFixed(1)}%`;
}

interface ScoreChartProps {
  result: ScreeningResult;
}

export function ScoreChart({ result }: ScoreChartProps) {
  const data = CLASS_NAMES.map((name) => ({
    name,
    score: Number((result.scores[name] * 100).toFixed(1)),
    isTop: name === result.prediction && !result.abstained,
  }));

  return (
    <div className="w-full">
      <div className="h-[260px] w-full sm:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 8, right: 24, bottom: 8, left: 16 }}
            barCategoryGap={12}
          >
            <CartesianGrid
              horizontal={false}
              stroke="hsl(42 20% 88%)"
              strokeDasharray="3 3"
            />
            <XAxis
              type="number"
              domain={[0, 100]}
              tick={{ fontSize: 12, fill: 'hsl(215 14% 42%)' }}
              tickFormatter={(v) => `${v}%`}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fontSize: 13, fill: 'hsl(215 38% 18%)', fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
              width={96}
            />
            <Tooltip
              cursor={{ fill: 'hsl(42 24% 93%)' }}
              formatter={(value: number) => [`${value}%`, 'Model score']}
              contentStyle={{
                borderRadius: 12,
                border: '1px solid hsl(42 20% 88%)',
                fontSize: 13,
                boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
              }}
            />
            <Bar dataKey="score" radius={[0, 6, 6, 0]} maxBarSize={28}>
              {data.map((entry, i) => (
                <Cell
                  key={i}
                  fill={
                    entry.isTop
                      ? CLASS_COLORS[entry.name as ClassName]
                      : 'hsl(215 14% 70%)'
                  }
                  fillOpacity={entry.isTop ? 0.95 : 0.45}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Scores are uncalibrated model outputs, not medical probabilities.
      </p>
    </div>
  );
}

import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardBody, CardHeader } from '@/components/common/UI';

const CHART_COLORS = ['#2563EB', '#DC2626', '#F59E0B', '#10B981', '#6366F1', '#0EA5E9', '#EC4899'];

export const BarChartCard: React.FC<{
  title: string;
  subtitle?: string;
  data: Record<string, string | number>[];
  xKey: string;
  bars: { key: string; name: string; color?: string }[];
  height?: number;
}> = ({ title, subtitle, data, xKey, bars, height = 240 }) => (
  <Card>
    <CardHeader title={title} subtitle={subtitle} />
    <CardBody>
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#64748B' }} />
            <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
            <Tooltip
              contentStyle={{
                borderRadius: 10,
                border: '1px solid #E2E8F0',
                fontSize: 12,
              }}
            />
            {bars.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} />}
            {bars.map((b, idx) => (
              <Bar
                key={b.key}
                dataKey={b.key}
                name={b.name}
                fill={b.color || CHART_COLORS[idx % CHART_COLORS.length]}
                radius={[4, 4, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </CardBody>
  </Card>
);

export const TrendAreaChartCard: React.FC<{
  title: string;
  subtitle?: string;
  data: Record<string, string | number>[];
  xKey: string;
  areas: { key: string; name: string; color?: string }[];
  height?: number;
}> = ({ title, subtitle, data, xKey, areas, height = 240 }) => (
  <Card>
    <CardHeader title={title} subtitle={subtitle} />
    <CardBody>
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>
          <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#64748B' }} />
            <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
            <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }} />
            {areas.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} />}
            {areas.map((a, idx) => {
              const color = a.color || CHART_COLORS[idx % CHART_COLORS.length];
              return (
                <Area
                  key={a.key}
                  type="monotone"
                  dataKey={a.key}
                  name={a.name}
                  stroke={color}
                  fill={color}
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
              );
            })}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </CardBody>
  </Card>
);

export const DonutChartCard: React.FC<{
  title: string;
  subtitle?: string;
  data: { name: string; value: number; color?: string }[];
  height?: number;
}> = ({ title, subtitle, data, height = 240 }) => (
  <Card>
    <CardHeader title={title} subtitle={subtitle} />
    <CardBody>
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={80}
              paddingAngle={3}
            >
              {data.map((entry, idx) => (
                <Cell key={entry.name} fill={entry.color || CHART_COLORS[idx % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </CardBody>
  </Card>
);

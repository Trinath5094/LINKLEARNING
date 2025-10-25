
'use client';

import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from 'recharts';
import type { Resource } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface AnalyticsClientProps {
  resources: Resource[];
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#0088fe', '#00c49f'];
const PROGRESS_COLORS: { [key: string]: string } = {
  'Completed': 'hsl(var(--chart-2))',
  'In Progress': 'hsl(var(--chart-1))',
  'Not Started': 'hsl(var(--muted))',
};


export default function AnalyticsClient({ resources }: AnalyticsClientProps) {
  const resourcesByCategory = useMemo(() => {
    const categoryCount: { [key: string]: number } = {};
    resources.forEach((resource) => {
      categoryCount[resource.category] =
        (categoryCount[resource.category] || 0) + 1;
    });
    return Object.entries(categoryCount).map(([name, value]) => ({
      name,
      value,
    }));
  }, [resources]);

  const progressStatus = useMemo(() => {
    const statusCount: { [key: string]: number } = {
      'Not Started': 0,
      'In Progress': 0,
      Completed: 0,
    };
    resources.forEach((resource) => {
      statusCount[resource.progress] = (statusCount[resource.progress] || 0) + 1;
    });
    return Object.entries(statusCount).map(([name, value]) => ({ name, value, fill: PROGRESS_COLORS[name] }));
  }, [resources]);

   const timeSpentByCategory = useMemo(() => {
    const categoryTime: { [key: string]: number } = {};
    resources.forEach((resource) => {
      if (resource.timeSpent > 0) {
        categoryTime[resource.category] =
          (categoryTime[resource.category] || 0) + resource.timeSpent;
      }
    });
    return Object.entries(categoryTime)
      .map(([name, value]) => ({
        name,
        value: Math.round(value / 60), // minutes
      }))
      .filter(item => item.value > 0);
  }, [resources]);

  return (
    <div className="grid auto-rows-fr grid-cols-1 gap-4 lg:grid-cols-2">
      <Card className="col-span-1">
        <CardHeader>
          <CardTitle className="font-headline">Resources by Category</CardTitle>
          <CardDescription>
            A breakdown of your learning materials by category.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={resourcesByCategory}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))',
                  borderColor: 'hsl(var(--border))',
                }}
              />
              <Bar
                dataKey="value"
                name="Resources"
                fill="hsl(var(--primary))"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card className="col-span-1">
        <CardHeader>
          <CardTitle className="font-headline">Progress Overview</CardTitle>
          <CardDescription>
            A summary of your learning progress across all resources.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={progressStatus}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={120}
                dataKey="value"
              >
                {progressStatus.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.fill}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))',
                  borderColor: 'hsl(var(--border))',
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card className="col-span-1 lg:col-span-2">
        <CardHeader>
          <CardTitle className="font-headline">Time Spent by Category (Minutes)</CardTitle>
          <CardDescription>
            How you're investing your learning time across different topics.
          </CardDescription>
        </CardHeader>
        <CardContent>
           <ResponsiveContainer width="100%" height={350}>
            {timeSpentByCategory.length > 0 ? (
              <BarChart data={timeSpentByCategory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  formatter={(value) => `${value} min`}
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    borderColor: 'hsl(var(--border))',
                  }}
                />
                <Bar
                  dataKey="value"
                  name="Minutes"
                  fill="hsl(var(--accent))"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            ) : (
              <div className="flex h-[350px] items-center justify-center text-center text-muted-foreground">
                <p>No time tracked yet. <br/> Use the study timer on the dashboard to log your learning sessions!</p>
              </div>
            )}
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Briefcase, Clock, CalendarClock } from 'lucide-react';
import { isAfter, parseISO, differenceInDays, format } from 'date-fns';
import {
  BarChart, Bar, XAxis, YAxis, PieChart, Pie, Cell, Tooltip,
} from 'recharts';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PriorityBadge } from '@/components/shared/PriorityBadge';
import { useClients } from '@/hooks/useClients';
import { useMatters } from '@/hooks/useMatters';
import { MATTER_STATUSES, MATTER_TYPES } from '@/types/legal';

const STATUS_COLORS: Record<string, string> = {
  Active: 'hsl(142 71% 45%)',
  'Pending Review': 'hsl(45 93% 47%)',
  'In Discovery': 'hsl(217 91% 60%)',
  Closed: 'hsl(240 5% 45%)',
  'On Hold': 'hsl(25 95% 53%)',
};

const TYPE_COLORS = [
  'hsl(217 91% 60%)',
  'hsl(280 67% 60%)',
  'hsl(142 71% 45%)',
  'hsl(25 95% 53%)',
  'hsl(0 84% 60%)',
  'hsl(45 93% 47%)',
];

const barChartConfig: ChartConfig = {
  count: { label: 'Matters', color: 'hsl(217 91% 60%)' },
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const { clients, getClient } = useClients();
  const { matters } = useMatters();

  const today = new Date();

  const activeMatters = useMemo(
    () => matters.filter((m) => m.status === 'Active'),
    [matters]
  );
  const pendingMatters = useMemo(
    () => matters.filter((m) => m.status === 'Pending Review'),
    [matters]
  );
  const upcomingDeadlines = useMemo(
    () =>
      matters.filter((m) => {
        const due = parseISO(m.dueDate);
        const diff = differenceInDays(due, today);
        return diff >= 0 && diff <= 14 && m.status !== 'Closed';
      }),
    [matters]
  );

  const statusChartData = MATTER_STATUSES.map((s) => ({
    status: s,
    count: matters.filter((m) => m.status === s).length,
  }));

  const typeChartData = MATTER_TYPES.map((t) => ({
    name: t,
    value: matters.filter((m) => m.type === t).length,
  })).filter((d) => d.value > 0);

  const recentMatters = useMemo(
    () =>
      [...matters]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
    [matters]
  );

  const metrics = [
    {
      title: 'Total Clients',
      value: clients.length,
      icon: Users,
      sub: `${clients.filter((c) => c.status === 'Active').length} active`,
    },
    {
      title: 'Active Matters',
      value: activeMatters.length,
      icon: Briefcase,
      sub: `${matters.length} total matters`,
    },
    {
      title: 'Pending Review',
      value: pendingMatters.length,
      icon: Clock,
      sub: 'Awaiting review',
    },
    {
      title: 'Upcoming Deadlines',
      value: upcomingDeadlines.length,
      icon: CalendarClock,
      sub: 'Within 14 days',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Metric cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((m) => (
          <Card key={m.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {m.title}
              </CardTitle>
              <m.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{m.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{m.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Matters by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={barChartConfig} className="h-52 w-full">
              <BarChart data={statusChartData} margin={{ left: -16 }}>
                <XAxis dataKey="status" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} />
                <Tooltip content={<ChartTooltipContent />} />
                <Bar dataKey="count" radius={4}>
                  {statusChartData.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_COLORS[entry.status] ?? 'hsl(217 91% 60%)'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Matters by Type</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-52 w-full">
              <PieChart>
                <Pie
                  data={typeChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, value }) => `${name} (${value})`}
                  labelLine={false}
                >
                  {typeChartData.map((_, i) => (
                    <Cell key={i} fill={TYPE_COLORS[i % TYPE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent matters table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Matters</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Due Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentMatters.map((matter) => {
                const client = getClient(matter.clientId);
                const overdue =
                  matter.status !== 'Closed' &&
                  isAfter(today, parseISO(matter.dueDate));
                return (
                  <TableRow
                    key={matter.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => navigate(`/matters/${matter.id}`)}
                  >
                    <TableCell className="font-medium">{matter.title}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {client?.name ?? '—'}
                    </TableCell>
                    <TableCell>{matter.type}</TableCell>
                    <TableCell>
                      <StatusBadge status={matter.status} />
                    </TableCell>
                    <TableCell>
                      <PriorityBadge priority={matter.priority} />
                    </TableCell>
                    <TableCell
                      className={overdue ? 'text-red-400 font-medium' : ''}
                    >
                      {format(parseISO(matter.dueDate), 'MMM d, yyyy')}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

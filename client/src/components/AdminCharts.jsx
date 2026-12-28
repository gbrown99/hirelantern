import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { JOB_TYPES } from '../utils/jobs';

const TEXT = { fill: '#fff', fontSize: 12 };
const TOOLTIP = {
  contentStyle: { backgroundColor: '#171717', border: '1px solid #525252' },
  itemStyle: { color: '#fff' },
  labelStyle: { color: '#fff' },
  cursor: { fill: 'rgb(255 255 255 / 6%)' },
};

// Counts things by name, with the biggest first.
function countBy(items, getName) {
  const counts = {};
  for (const item of items) {
    const name = getName(item);
    counts[name] = (counts[name] ?? 0) + 1;
  }
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

function ChartCard({ title, data }) {
  return (
    <section className="panel" aria-label={title}>
      <h2 className="panel-title mb-2">{title}</h2>
      <div className="panel-body h-56 p-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 32 }}>
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="name"
              width={130}
              tick={TEXT}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip {...TOOLTIP} />
            <Bar dataKey="count" fill="#6cab95" barSize={22} radius={[0, 4, 4, 0]}>
              <LabelList dataKey="count" position="right" style={TEXT} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default function AdminCharts({ users, jobs, tickets }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <ChartCard title="Jobs by Type" data={countBy(jobs, (job) => JOB_TYPES[job.jobType].label)} />
      <ChartCard title="Top Industries" data={countBy(jobs, (job) => job.industry).slice(0, 5)} />
      <ChartCard
        title="Accounts"
        data={countBy(users, (user) =>
          user.isDisabled ? 'Disabled' : user.isAdmin ? 'Admin' : 'Active',
        )}
      />
      <ChartCard
        title="Tickets"
        data={countBy(tickets, (ticket) => (ticket.resolved ? 'Resolved' : 'Open'))}
      />
    </div>
  );
}

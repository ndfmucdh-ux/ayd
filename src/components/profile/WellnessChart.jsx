import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';

// Generate mock historical data seeded from current profile values
function buildChartData(profile, subscriptions) {
  const weeks = 8;
  const now = new Date();
  const data = [];

  const baseSleep = profile?.sleepHours || 6.5;
  const baseEnergy = profile?.energyLevel === 'high' ? 8 : profile?.energyLevel === 'moderate' ? 5 : 3;
  const activeSubs = subscriptions.filter(s => s.status === 'active').length;

  for (let i = weeks - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i * 7);
    const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    // Simulate improvement trend as subscriptions are active
    const weekImprovement = (weeks - i) / weeks;
    const subsBoost = activeSubs * 0.3 * weekImprovement;

    const sleepVariance = (Math.random() - 0.5) * 0.8;
    const energyVariance = (Math.random() - 0.5) * 1.2;

    data.push({
      week: label,
      sleep: Math.min(9, Math.max(4, parseFloat((baseSleep + subsBoost * 0.5 + sleepVariance).toFixed(1)))),
      energy: Math.min(10, Math.max(1, parseFloat((baseEnergy + subsBoost + energyVariance).toFixed(1)))),
      activeSubs,
    });
  }
  return data;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-xl p-2.5 shadow-card text-xs">
      <p className="font-bold text-foreground mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }} className="font-medium">
          {p.name}: {p.value}{p.dataKey === 'sleep' ? 'h' : '/10'}
        </p>
      ))}
    </div>
  );
};

export default function WellnessChart({ profile, subscriptions = [] }) {
  const data = buildChartData(profile, subscriptions);
  const activeSubs = subscriptions.filter(s => s.status === 'active').length;

  return (
    <div className="bg-card rounded-2xl border border-border p-4 shadow-card mx-4 mb-4">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-forest" />
          <p className="font-bold text-sm text-foreground">Wellness Trends</p>
        </div>
        <span className="text-[10px] bg-sage-light text-forest font-bold px-2 py-0.5 rounded-full">
          {activeSubs} active sub{activeSubs !== 1 ? 's' : ''}
        </span>
      </div>
      <p className="text-[10px] text-muted-foreground mb-3">Sleep & energy over the last 8 weeks</p>

      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={data} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(138 18% 88%)" />
          <XAxis dataKey="week" tick={{ fontSize: 9, fill: 'hsl(161 20% 45%)' }} tickLine={false} axisLine={false} interval={1} />
          <YAxis tick={{ fontSize: 9, fill: 'hsl(161 20% 45%)' }} tickLine={false} axisLine={false} domain={[0, 10]} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '8px' }} />
          <Line type="monotone" dataKey="sleep" name="Sleep (h)" stroke="hsl(161 79% 14%)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          <Line type="monotone" dataKey="energy" name="Energy /10" stroke="hsl(42 80% 46%)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>

      {activeSubs > 0 && (
        <p className="text-[10px] text-muted-foreground mt-2 text-center">
          📈 Trending upward since your supplements were activated
        </p>
      )}
    </div>
  );
}
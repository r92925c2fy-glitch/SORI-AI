import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const pipelineBars = [42, 58, 47, 71, 63, 80, 68, 92, 74, 88, 79, 95];
const revenueBars = [35, 48, 44, 62, 58, 70, 66, 78, 72, 84, 81, 90];

function BarChartPlaceholder({
  bars,
  colorClass,
}: {
  bars: number[];
  colorClass: string;
}) {
  return (
    <div className="flex h-48 items-end gap-2 pt-4">
      {bars.map((height, index) => (
        <div key={index} className="flex flex-1 flex-col items-center gap-2">
          <div
            className={`w-full rounded-t-md ${colorClass}`}
            style={{ height: `${height}%` }}
          />
          <span className="text-muted-foreground text-[10px]">
            {["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"][index]}
          </span>
        </div>
      ))}
    </div>
  );
}

function LineChartPlaceholder() {
  return (
    <div className="relative h-48 pt-4">
      <svg viewBox="0 0 400 160" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(15 23 42 / 0.18)" />
            <stop offset="100%" stopColor="rgb(15 23 42 / 0)" />
          </linearGradient>
        </defs>
        <path
          d="M0,120 C40,100 60,90 100,95 C140,100 160,70 200,75 C240,80 260,45 300,50 C340,55 360,30 400,25 L400,160 L0,160 Z"
          fill="url(#lineGradient)"
        />
        <path
          d="M0,120 C40,100 60,90 100,95 C140,100 160,70 200,75 C240,80 260,45 300,50 C340,55 360,30 400,25"
          fill="none"
          stroke="rgb(15 23 42)"
          strokeWidth="3"
        />
      </svg>
    </div>
  );
}

export function DashboardCharts() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="border-slate-200 shadow-sm lg:col-span-2">
        <CardHeader>
          <CardTitle>Hiring Pipeline</CardTitle>
          <CardDescription>Candidate volume across recruitment stages</CardDescription>
        </CardHeader>
        <CardContent>
          <BarChartPlaceholder bars={pipelineBars} colorClass="bg-slate-900" />
        </CardContent>
      </Card>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle>Interview Conversion</CardTitle>
          <CardDescription>Weekly offer acceptance trend</CardDescription>
        </CardHeader>
        <CardContent>
          <LineChartPlaceholder />
        </CardContent>
      </Card>

      <Card className="border-slate-200 shadow-sm lg:col-span-3">
        <CardHeader>
          <CardTitle>Revenue Forecast</CardTitle>
          <CardDescription>Projected placement revenue for the next 12 months</CardDescription>
        </CardHeader>
        <CardContent>
          <BarChartPlaceholder bars={revenueBars} colorClass="bg-emerald-500/80" />
        </CardContent>
      </Card>
    </div>
  );
}

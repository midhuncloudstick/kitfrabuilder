import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, HardHat, Timer, TrendingUp } from "lucide-react";

const metrics = [
  {
    title: "Active Projects",
    value: "12",
    icon: Building2,
    description: "Currently in progress",
  },
  {
    title: "Team Members",
    value: "48",
    icon: HardHat,
    description: "Across all projects",
  },
  {
    title: "On Schedule",
    value: "92%",
    icon: Timer,
    description: "Projects on time",
  }
];

export function DashboardMetrics() {
  return (
    <div className="grid grid-cols-3 gap-4">
      {metrics.map((metric) => (
        <Card key={metric.title} className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-[#042F6B] dark:text-[#86A2FD]">
              {metric.title}
            </CardTitle>
            <div className="p-2 rounded-full bg-[#E5EDF5] dark:bg-[#053985]">
              <metric.icon className="h-4 w-4 text-[#053985] dark:text-[#86A2FD]" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#042F6B] dark:text-[#E5EDF5]">
              {metric.value}
            </div>
            <p className="text-xs text-muted-foreground">{metric.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
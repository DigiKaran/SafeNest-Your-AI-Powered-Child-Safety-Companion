import { ScreenTimeCard } from "@/components/dashboard/screen-time-card";
import { ActivityMonitorCard } from "@/components/dashboard/activity-monitor-card";
import { SafetyAlertsCard } from "@/components/dashboard/safety-alerts-card";
import { Separator } from "@/components/ui/separator";

export default function DashboardPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">
          Parental Dashboard
        </h2>
      </div>
      <p className="text-muted-foreground">
        An overview of your child's digital world.
      </p>
      <Separator />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <ScreenTimeCard />
        <SafetyAlertsCard />
      </div>
      <ActivityMonitorCard />
    </div>
  );
}

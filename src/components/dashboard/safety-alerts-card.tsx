"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldAlert, ShieldCheck, FileSearch } from "lucide-react";
import {
  detectSuspiciousActivity,
  type DetectSuspiciousActivityOutput,
} from "@/ai/flows/detect-suspicious-activity";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "../ui/skeleton";

const mockActivityLog =
  "User visited 'all-games-free.com', downloaded 'super_shooter_pro.exe', watched a video titled 'scary clown pranks', and spent 3 hours on a chat app with unknown users.";
const mockSafeActivityLog =
  "User played 'Logic Maze' and 'Memory Match', watched 'Journey to the Stars', and visited 'kids-science.com' and 'pbskids.org'.";

export function SafetyAlertsCard() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DetectSuspiciousActivityOutput | null>(
    null
  );

  const handleCheckActivity = async (log: string) => {
    setLoading(true);
    setResult(null);
    const analysis = await detectSuspiciousActivity({ activityData: log });
    setResult(analysis);
    setLoading(false);
  };

  return (
    <Card className="col-span-full md:col-span-1">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileSearch className="w-6 h-6" />
          AI Safety Check
        </CardTitle>
        <CardDescription>
          Use AI to scan activity logs for anything suspicious.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button
            onClick={() => handleCheckActivity(mockActivityLog)}
            disabled={loading}
            variant="destructive"
            className="flex-1"
          >
            Check Risky Log
          </Button>
          <Button
            onClick={() => handleCheckActivity(mockSafeActivityLog)}
            disabled={loading}
            className="flex-1"
          >
            Check Safe Log
          </Button>
        </div>
        {loading && (
          <div className="space-y-2">
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        )}
        {result && (
          <Alert variant={result.isSuspicious ? "destructive" : "default"}>
            {result.isSuspicious ? (
              <ShieldAlert className="h-4 w-4" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            <AlertTitle>
              {result.isSuspicious ? "Suspicious Activity Detected" : "All Clear!"}
            </AlertTitle>
            <AlertDescription>
              {result.isSuspicious
                ? result.alertMessage
                : "The scanned activity appears to be safe."}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}

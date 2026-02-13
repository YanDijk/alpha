import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function StudentAttendance() {
  const { profileId } = useAuth();
  const [weekDays, setWeekDays] = useState<boolean[]>([false, false, false, false, false, false, false]);
  const [monthlyPercent, setMonthlyPercent] = useState(0);

  useEffect(() => {
    if (!profileId) return;
    loadData();
  }, [profileId]);

  const loadData = async () => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [{ data: weekAtt }, { data: monthAtt }] = await Promise.all([
      supabase.from("attendance").select("date, present").eq("student_id", profileId!)
        .gte("date", startOfWeek.toISOString().split("T")[0]),
      supabase.from("attendance").select("present").eq("student_id", profileId!)
        .gte("date", startOfMonth.toISOString().split("T")[0]),
    ]);

    const days = [false, false, false, false, false, false, false];
    weekAtt?.forEach(a => { if (a.present) days[new Date(a.date).getDay()] = true; });
    setWeekDays(days);

    if (monthAtt && monthAtt.length > 0) {
      const presentCount = monthAtt.filter(a => a.present).length;
      setMonthlyPercent(Math.round((presentCount / monthAtt.length) * 100));
    }
  };

  const dayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Minha Presença</h1>

      <Card>
        <CardHeader><CardTitle className="text-lg">Semana Atual</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2 text-center">
            {dayNames.map((d, i) => (
              <div key={d} className="space-y-1">
                <span className="text-xs text-muted-foreground">{d}</span>
                <div className="flex justify-center">
                  {weekDays[i] ? <CheckCircle2 className="h-7 w-7 text-green-500" /> : <XCircle className="h-7 w-7 text-muted-foreground/30" />}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Frequência Mensal</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-3xl font-bold">{monthlyPercent}%</span>
            <span className="text-sm text-muted-foreground">de presença</span>
          </div>
          <Progress value={monthlyPercent} className="h-3" />
        </CardContent>
      </Card>
    </div>
  );
}

import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BeltBadge } from "@/lib/belt-colors";
import { CreditCard, Award, CheckCircle2, XCircle } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

type Profile = Tables<"profiles">;

export default function StudentDashboard() {
  const { profileId } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [nextPayment, setNextPayment] = useState<{ due_date: string; amount: number } | null>(null);
  const [weekDays, setWeekDays] = useState<boolean[]>([false, false, false, false, false, false, false]);

  useEffect(() => {
    if (!profileId) return;
    loadData();
  }, [profileId]);

  const loadData = async () => {
    const [{ data: prof }, { data: pay }, { data: att }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", profileId!).single(),
      supabase.from("payments").select("due_date, amount").eq("student_id", profileId!).eq("status", "pendente").order("due_date").limit(1),
      supabase.from("attendance").select("date, present").eq("student_id", profileId!)
        .gte("date", (() => { const d = new Date(); d.setDate(d.getDate() - d.getDay()); return d.toISOString().split("T")[0]; })()),
    ]);
    setProfile(prof);
    setNextPayment(pay?.[0] ? { due_date: pay[0].due_date, amount: Number(pay[0].amount) } : null);

    const days = [false, false, false, false, false, false, false];
    att?.forEach(a => {
      if (a.present) days[new Date(a.date).getDay()] = true;
    });
    setWeekDays(days);
  };

  if (!profile) return null;

  const dayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Olá, {profile.full_name || "Aluno"}!</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Faixa Atual</CardTitle>
            <Award className="h-5 w-5 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <BeltBadge belt={profile.belt} degree={profile.belt_degree} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Plano</CardTitle>
            <CreditCard className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold capitalize">{profile.plan}</div>
            <p className="text-xs text-muted-foreground">Status: {profile.status}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Próxima Cobrança</CardTitle>
            <CreditCard className="h-5 w-5 text-emerald-500" />
          </CardHeader>
          <CardContent>
            {nextPayment ? (
              <div>
                <div className="text-lg font-bold">R$ {nextPayment.amount.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">{new Date(nextPayment.due_date).toLocaleDateString("pt-BR")}</p>
              </div>
            ) : <span className="text-sm text-muted-foreground">Nenhuma pendente</span>}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-lg">Frequência da Semana</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2 text-center">
            {dayNames.map((d, i) => (
              <div key={d} className="space-y-1">
                <span className="text-xs text-muted-foreground">{d}</span>
                <div className="flex justify-center">
                  {weekDays[i] ? (
                    <CheckCircle2 className="h-6 w-6 text-green-500" />
                  ) : (
                    <XCircle className="h-6 w-6 text-muted-foreground/30" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Users, AlertTriangle, DollarSign, Award } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ active: 0, overdue: 0, revenue: 0, graduations: 0 });
  const [weeklyAttendance, setWeeklyAttendance] = useState<{ day: string; count: number }[]>([]);

  useEffect(() => {
    loadStats();
    loadWeeklyAttendance();
  }, []);

  const loadStats = async () => {
    const [{ count: active }, { count: overdue }, payments, { count: grads }] = await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }).eq("status", "ativo"),
      supabase.from("profiles").select("*", { count: "exact", head: true }).eq("status", "inadimplente"),
      supabase.from("payments").select("amount").eq("status", "pago")
        .gte("paid_date", new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0]),
      supabase.from("graduations").select("*", { count: "exact", head: true })
        .gte("awarded_at", new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0]),
    ]);
    const revenue = payments.data?.reduce((sum, p) => sum + Number(p.amount), 0) ?? 0;
    setStats({ active: active ?? 0, overdue: overdue ?? 0, revenue, graduations: grads ?? 0 });
  };

  const loadWeeklyAttendance = async () => {
    const days = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    
    const { data } = await supabase
      .from("attendance")
      .select("date")
      .eq("present", true)
      .gte("date", startOfWeek.toISOString().split("T")[0])
      .lte("date", today.toISOString().split("T")[0]);

    const counts: Record<string, number> = {};
    days.forEach(d => counts[d] = 0);
    data?.forEach(a => {
      const d = new Date(a.date);
      counts[days[d.getDay()]] = (counts[days[d.getDay()]] || 0) + 1;
    });
    setWeeklyAttendance(days.map(day => ({ day, count: counts[day] })));
  };

  const cards = [
    { title: "Alunos Ativos", value: stats.active, icon: Users, color: "text-green-500" },
    { title: "Inadimplentes", value: stats.overdue, icon: AlertTriangle, color: "text-primary" },
    { title: "Receita do Mês", value: `R$ ${stats.revenue.toFixed(2)}`, icon: DollarSign, color: "text-emerald-500" },
    { title: "Graduações Próximas", value: stats.graduations, icon: Award, color: "text-yellow-500" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{c.title}</CardTitle>
              <c.icon className={`h-5 w-5 ${c.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{c.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Presença Semanal</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyAttendance}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 16%)" />
                <XAxis dataKey="day" stroke="hsl(0 0% 55%)" />
                <YAxis stroke="hsl(0 0% 55%)" />
                <Tooltip contentStyle={{ backgroundColor: "hsl(0 0% 7%)", border: "1px solid hsl(0 0% 16%)" }} />
                <Bar dataKey="count" fill="hsl(0 72% 51%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

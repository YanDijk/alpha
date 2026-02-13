import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

type Profile = Tables<"profiles">;

export default function Attendance() {
  const [students, setStudents] = useState<Profile[]>([]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendance, setAttendance] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  useEffect(() => { loadStudents(); }, []);
  useEffect(() => { if (students.length) loadAttendance(); }, [date, students]);

  const loadStudents = async () => {
    const { data } = await supabase.from("profiles").select("*").eq("status", "ativo").order("full_name");
    setStudents(data ?? []);
  };

  const loadAttendance = async () => {
    const { data } = await supabase.from("attendance").select("student_id, present").eq("date", date);
    const map: Record<string, boolean> = {};
    data?.forEach(a => { map[a.student_id] = a.present; });
    setAttendance(map);
  };

  const toggleAttendance = async (studentId: string, present: boolean) => {
    setAttendance(prev => ({ ...prev, [studentId]: present }));
    const { error } = await supabase.from("attendance").upsert(
      { student_id: studentId, date, present },
      { onConflict: "student_id,date" }
    );
    if (error) toast({ title: "Erro", description: error.message, variant: "destructive" });
  };

  const presentCount = Object.values(attendance).filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold">Controle de Presença</h1>
        <div className="flex items-center gap-3">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-auto" />
          <span className="text-sm text-muted-foreground">{presentCount}/{students.length} presentes</span>
        </div>
      </div>

      <Card>
        <CardContent className="divide-y divide-border p-0">
          {students.map(s => (
            <div key={s.id} className="flex items-center justify-between px-4 py-3">
              <span className="font-medium">{s.full_name || s.email}</span>
              <Switch
                checked={attendance[s.id] ?? false}
                onCheckedChange={(checked) => toggleAttendance(s.id, checked)}
              />
            </div>
          ))}
          {students.length === 0 && (
            <div className="text-center text-muted-foreground py-8">Nenhum aluno ativo</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

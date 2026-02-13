import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BeltBadge } from "@/lib/belt-colors";
import { useToast } from "@/hooks/use-toast";
import { Constants } from "@/integrations/supabase/types";
import { Plus } from "lucide-react";

type Profile = Tables<"profiles">;
type Graduation = Tables<"graduations">;

export default function Graduations() {
  const [graduations, setGraduations] = useState<(Graduation & { profiles: Pick<Profile, "full_name"> | null })[]>([]);
  const [students, setStudents] = useState<Profile[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ student_id: "", belt: "branca", degree: 0, awarded_at: new Date().toISOString().split("T")[0], notes: "" });
  const { toast } = useToast();

  useEffect(() => { load(); }, []);

  const load = async () => {
    const [{ data: grads }, { data: studs }] = await Promise.all([
      supabase.from("graduations").select("*, profiles(full_name)").order("awarded_at", { ascending: false }),
      supabase.from("profiles").select("*").eq("status", "ativo"),
    ]);
    setGraduations(grads ?? []);
    setStudents(studs ?? []);
  };

  const handleSave = async () => {
    const { error } = await supabase.from("graduations").insert({
      student_id: form.student_id,
      belt: form.belt as Graduation["belt"],
      degree: form.degree,
      awarded_at: form.awarded_at,
      notes: form.notes || null,
    });
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }

    // Update student belt
    await supabase.from("profiles").update({ belt: form.belt as Profile["belt"], belt_degree: form.degree }).eq("id", form.student_id);
    toast({ title: "Graduação registrada!" });
    setDialogOpen(false);
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Graduações</h1>
        <Button onClick={() => { setForm({ student_id: "", belt: "branca", degree: 0, awarded_at: new Date().toISOString().split("T")[0], notes: "" }); setDialogOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Nova Graduação
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Aluno</TableHead>
                <TableHead>Faixa</TableHead>
                <TableHead>Data</TableHead>
                <TableHead className="hidden md:table-cell">Notas</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {graduations.map(g => (
                <TableRow key={g.id}>
                  <TableCell className="font-medium">{g.profiles?.full_name || "—"}</TableCell>
                  <TableCell><BeltBadge belt={g.belt} degree={g.degree} /></TableCell>
                  <TableCell className="text-muted-foreground">{new Date(g.awarded_at).toLocaleDateString("pt-BR")}</TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">{g.notes || "—"}</TableCell>
                </TableRow>
              ))}
              {graduations.length === 0 && (
                <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">Nenhuma graduação registrada</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nova Graduação</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-1">
              <Label>Aluno</Label>
              <Select value={form.student_id} onValueChange={(v) => setForm({ ...form, student_id: v })}>
                <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                <SelectContent>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Faixa</Label>
                <Select value={form.belt} onValueChange={(v) => setForm({ ...form, belt: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{Constants.public.Enums.belt_color.map(b => <SelectItem key={b} value={b}>{b.charAt(0).toUpperCase() + b.slice(1)}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Grau</Label><Input type="number" min={0} max={4} value={form.degree} onChange={(e) => setForm({ ...form, degree: parseInt(e.target.value) || 0 })} /></div>
            </div>
            <div className="space-y-1"><Label>Data</Label><Input type="date" value={form.awarded_at} onChange={(e) => setForm({ ...form, awarded_at: e.target.value })} /></div>
            <div className="space-y-1"><Label>Observações</Label><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
            <Button onClick={handleSave} className="w-full" disabled={!form.student_id}>Salvar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Plus, Check, AlertTriangle } from "lucide-react";

type Payment = Tables<"payments">;
type Profile = Tables<"profiles">;

const statusVariant: Record<string, "default" | "destructive" | "secondary"> = {
  pago: "default",
  atrasado: "destructive",
  pendente: "secondary",
};

export default function Payments() {
  const [payments, setPayments] = useState<(Payment & { profiles: Pick<Profile, "full_name"> | null })[]>([]);
  const [students, setStudents] = useState<Profile[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ student_id: "", amount: "", due_date: "", notes: "" });
  const { toast } = useToast();

  useEffect(() => { load(); }, []);

  const load = async () => {
    const [{ data: pays }, { data: studs }] = await Promise.all([
      supabase.from("payments").select("*, profiles(full_name)").order("due_date", { ascending: false }),
      supabase.from("profiles").select("*").eq("status", "ativo"),
    ]);
    setPayments(pays ?? []);
    setStudents(studs ?? []);
  };

  const handleCreate = async () => {
    const { error } = await supabase.from("payments").insert({
      student_id: form.student_id,
      amount: parseFloat(form.amount),
      due_date: form.due_date,
      notes: form.notes || null,
    });
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Cobrança criada!" });
    setDialogOpen(false);
    load();
  };

  const markAsPaid = async (id: string) => {
    await supabase.from("payments").update({ status: "pago", paid_date: new Date().toISOString().split("T")[0] }).eq("id", id);
    toast({ title: "Marcado como pago!" });
    load();
  };

  const markAsOverdue = async (id: string) => {
    await supabase.from("payments").update({ status: "atrasado" }).eq("id", id);
    toast({ title: "Marcado como atrasado" });
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Pagamentos</h1>
        <Button onClick={() => { setForm({ student_id: "", amount: "", due_date: "", notes: "" }); setDialogOpen(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Nova Cobrança
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Aluno</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Vencimento</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map(p => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.profiles?.full_name || "—"}</TableCell>
                  <TableCell>R$ {Number(p.amount).toFixed(2)}</TableCell>
                  <TableCell className="text-muted-foreground">{new Date(p.due_date).toLocaleDateString("pt-BR")}</TableCell>
                  <TableCell><Badge variant={statusVariant[p.status]}>{p.status}</Badge></TableCell>
                  <TableCell className="text-right space-x-1">
                    {p.status !== "pago" && (
                      <>
                        <Button variant="ghost" size="icon" onClick={() => markAsPaid(p.id)} title="Marcar como pago"><Check className="h-4 w-4 text-green-500" /></Button>
                        {p.status !== "atrasado" && (
                          <Button variant="ghost" size="icon" onClick={() => markAsOverdue(p.id)} title="Marcar como atrasado"><AlertTriangle className="h-4 w-4 text-primary" /></Button>
                        )}
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {payments.length === 0 && (
                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Nenhum pagamento registrado</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nova Cobrança</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-1">
              <Label>Aluno</Label>
              <Select value={form.student_id} onValueChange={(v) => setForm({ ...form, student_id: v })}>
                <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                <SelectContent>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Valor (R$)</Label><Input type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></div>
              <div className="space-y-1"><Label>Vencimento</Label><Input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} /></div>
            </div>
            <div className="space-y-1"><Label>Observações</Label><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
            <Button onClick={handleCreate} className="w-full" disabled={!form.student_id || !form.amount || !form.due_date}>Criar Cobrança</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

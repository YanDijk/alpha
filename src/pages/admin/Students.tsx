import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BeltBadge } from "@/lib/belt-colors";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, UserX, UserCheck } from "lucide-react";
import { Constants } from "@/integrations/supabase/types";

type Profile = Tables<"profiles">;

const statusVariant: Record<string, "default" | "destructive" | "secondary"> = {
  ativo: "default",
  inadimplente: "destructive",
  cancelado: "secondary",
};

export default function Students() {
  const [students, setStudents] = useState<Profile[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Profile | null>(null);
  const { toast } = useToast();

  // Form state
  const [form, setForm] = useState({
    full_name: "", email: "", phone: "", weight: "", age: "",
    belt: "branca" as Profile["belt"], belt_degree: 0,
    plan: "mensal" as Profile["plan"], status: "ativo" as Profile["status"],
  });

  useEffect(() => { loadStudents(); }, []);

  const loadStudents = async () => {
    const { data } = await supabase.from("profiles").select("*").order("full_name");
    setStudents(data ?? []);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ full_name: "", email: "", phone: "", weight: "", age: "", belt: "branca", belt_degree: 0, plan: "mensal", status: "ativo" });
    setDialogOpen(true);
  };

  const openEdit = (s: Profile) => {
    setEditing(s);
    setForm({
      full_name: s.full_name, email: s.email, phone: s.phone ?? "",
      weight: s.weight?.toString() ?? "", age: s.age?.toString() ?? "",
      belt: s.belt, belt_degree: s.belt_degree, plan: s.plan, status: s.status,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const payload = {
      full_name: form.full_name, email: form.email, phone: form.phone,
      weight: form.weight ? parseFloat(form.weight) : null,
      age: form.age ? parseInt(form.age) : null,
      belt: form.belt, belt_degree: form.belt_degree, plan: form.plan, status: form.status,
    };

    if (editing) {
      const { error } = await supabase.from("profiles").update(payload).eq("id", editing.id);
      if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Aluno atualizado!" });
    }
    // Note: creating students is done via auth registration
    setDialogOpen(false);
    loadStudents();
  };

  const toggleStatus = async (s: Profile) => {
    const newStatus = s.status === "ativo" ? "cancelado" : "ativo";
    await supabase.from("profiles").update({ status: newStatus }).eq("id", s.id);
    loadStudents();
    toast({ title: `Aluno ${newStatus === "ativo" ? "reativado" : "desativado"}` });
  };

  const filtered = students.filter(s => {
    const matchSearch = s.full_name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || s.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Alunos</h1>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar por nome ou email..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {Constants.public.Enums.student_status.map(s => (
              <SelectItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead className="hidden md:table-cell">Email</TableHead>
                <TableHead>Faixa</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(s => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.full_name || "—"}</TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">{s.email}</TableCell>
                  <TableCell><BeltBadge belt={s.belt} degree={s.belt_degree} /></TableCell>
                  <TableCell><Badge variant={statusVariant[s.status]}>{s.status}</Badge></TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button variant="ghost" size="sm" onClick={() => openEdit(s)}>Editar</Button>
                    <Button variant="ghost" size="icon" onClick={() => toggleStatus(s)}>
                      {s.status === "ativo" ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Nenhum aluno encontrado</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Editar Aluno" : "Novo Aluno"}</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Nome</Label><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
              <div className="space-y-1"><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1"><Label>Telefone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="space-y-1"><Label>Peso (kg)</Label><Input type="number" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} /></div>
              <div className="space-y-1"><Label>Idade</Label><Input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label>Faixa</Label>
                <Select value={form.belt} onValueChange={(v) => setForm({ ...form, belt: v as Profile["belt"] })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Constants.public.Enums.belt_color.map(b => <SelectItem key={b} value={b}>{b.charAt(0).toUpperCase() + b.slice(1)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Grau</Label><Input type="number" min={0} max={4} value={form.belt_degree} onChange={(e) => setForm({ ...form, belt_degree: parseInt(e.target.value) || 0 })} /></div>
              <div className="space-y-1">
                <Label>Plano</Label>
                <Select value={form.plan} onValueChange={(v) => setForm({ ...form, plan: v as Profile["plan"] })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Constants.public.Enums.plan_type.map(p => <SelectItem key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as Profile["status"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Constants.public.Enums.student_status.map(s => <SelectItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleSave} className="w-full">Salvar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

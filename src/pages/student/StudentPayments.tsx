import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Tables } from "@/integrations/supabase/types";

type Payment = Tables<"payments">;

const statusVariant: Record<string, "default" | "destructive" | "secondary"> = {
  pago: "default",
  atrasado: "destructive",
  pendente: "secondary",
};

export default function StudentPayments() {
  const { profileId } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);

  useEffect(() => {
    if (!profileId) return;
    supabase.from("payments").select("*").eq("student_id", profileId).order("due_date", { ascending: false })
      .then(({ data }) => setPayments(data ?? []));
  }, [profileId]);

  const pending = payments.filter(p => p.status !== "pago");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Meus Pagamentos</h1>

      {pending.length > 0 && (
        <Card className="border-primary/30">
          <CardHeader><CardTitle className="text-lg text-primary">Cobranças Pendentes</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {pending.map(p => (
              <div key={p.id} className="flex items-center justify-between rounded-lg bg-primary/5 px-4 py-3">
                <div>
                  <span className="font-bold">R$ {Number(p.amount).toFixed(2)}</span>
                  <span className="text-sm text-muted-foreground ml-2">Vence em {new Date(p.due_date).toLocaleDateString("pt-BR")}</span>
                </div>
                <Badge variant={statusVariant[p.status]}>{p.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle className="text-lg">Histórico Completo</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Valor</TableHead>
                <TableHead>Vencimento</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map(p => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">R$ {Number(p.amount).toFixed(2)}</TableCell>
                  <TableCell className="text-muted-foreground">{new Date(p.due_date).toLocaleDateString("pt-BR")}</TableCell>
                  <TableCell><Badge variant={statusVariant[p.status]}>{p.status}</Badge></TableCell>
                </TableRow>
              ))}
              {payments.length === 0 && (
                <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-8">Nenhum pagamento</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BeltBadge } from "@/lib/belt-colors";
import type { Tables } from "@/integrations/supabase/types";

type Profile = Tables<"profiles">;
type Graduation = Tables<"graduations">;

export default function StudentProfile() {
  const { profileId } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [graduations, setGraduations] = useState<Graduation[]>([]);

  useEffect(() => {
    if (!profileId) return;
    Promise.all([
      supabase.from("profiles").select("*").eq("id", profileId).single(),
      supabase.from("graduations").select("*").eq("student_id", profileId).order("awarded_at", { ascending: false }),
    ]).then(([{ data: p }, { data: g }]) => {
      setProfile(p);
      setGraduations(g ?? []);
    });
  }, [profileId]);

  if (!profile) return null;

  const fields = [
    { label: "Nome", value: profile.full_name },
    { label: "Email", value: profile.email },
    { label: "Telefone", value: profile.phone || "—" },
    { label: "Peso", value: profile.weight ? `${profile.weight} kg` : "—" },
    { label: "Idade", value: profile.age ?? "—" },
    { label: "Plano", value: profile.plan },
    { label: "Início", value: profile.start_date ? new Date(profile.start_date).toLocaleDateString("pt-BR") : "—" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Meu Perfil</h1>

      <Card>
        <CardHeader><CardTitle className="text-lg">Dados Pessoais</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {fields.map(f => (
            <div key={f.label}>
              <span className="text-xs text-muted-foreground">{f.label}</span>
              <p className="font-medium capitalize">{f.value}</p>
            </div>
          ))}
          <div>
            <span className="text-xs text-muted-foreground">Faixa</span>
            <div className="mt-1"><BeltBadge belt={profile.belt} degree={profile.belt_degree} /></div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Histórico de Graduações</CardTitle></CardHeader>
        <CardContent>
          {graduations.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">Nenhuma graduação registrada</p>
          ) : (
            <div className="relative border-l-2 border-border pl-6 space-y-4">
              {graduations.map(g => (
                <div key={g.id} className="relative">
                  <div className="absolute -left-[31px] top-1 h-3 w-3 rounded-full bg-primary" />
                  <div className="flex items-center gap-2">
                    <BeltBadge belt={g.belt} degree={g.degree} />
                    <span className="text-sm text-muted-foreground">{new Date(g.awarded_at).toLocaleDateString("pt-BR")}</span>
                  </div>
                  {g.notes && <p className="text-xs text-muted-foreground mt-1">{g.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

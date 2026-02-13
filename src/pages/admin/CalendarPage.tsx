import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Constants } from "@/integrations/supabase/types";
import { Plus, Clock, CalendarDays } from "lucide-react";

type TrainingSchedule = Tables<"training_schedule">;
type Event = Tables<"events">;

const dayNames = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export default function CalendarPage() {
  const [schedules, setSchedules] = useState<TrainingSchedule[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [scheduleDialog, setScheduleDialog] = useState(false);
  const [eventDialog, setEventDialog] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({ day_of_week: 1, start_time: "19:00", end_time: "20:30", description: "" });
  const [eventForm, setEventForm] = useState({ title: "", event_type: "outro" as Event["event_type"], event_date: "", description: "" });
  const { toast } = useToast();

  useEffect(() => { load(); }, []);

  const load = async () => {
    const [{ data: s }, { data: e }] = await Promise.all([
      supabase.from("training_schedule").select("*").order("day_of_week").order("start_time"),
      supabase.from("events").select("*").order("event_date"),
    ]);
    setSchedules(s ?? []);
    setEvents(e ?? []);
  };

  const saveSchedule = async () => {
    const { error } = await supabase.from("training_schedule").insert(scheduleForm);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Horário adicionado!" });
    setScheduleDialog(false);
    load();
  };

  const saveEvent = async () => {
    const { error } = await supabase.from("events").insert(eventForm);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Evento criado!" });
    setEventDialog(false);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Calendário</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2"><Clock className="h-5 w-5" /> Horários de Treino</CardTitle>
            <Button size="sm" onClick={() => setScheduleDialog(true)}><Plus className="h-4 w-4 mr-1" /> Adicionar</Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {schedules.map(s => (
              <div key={s.id} className="flex items-center justify-between rounded-lg bg-accent/50 px-3 py-2">
                <span className="font-medium text-sm">{dayNames[s.day_of_week]}</span>
                <span className="text-sm text-muted-foreground">{s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)}</span>
                <span className="text-xs text-muted-foreground">{s.description}</span>
              </div>
            ))}
            {schedules.length === 0 && <p className="text-muted-foreground text-center py-4">Nenhum horário cadastrado</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2"><CalendarDays className="h-5 w-5" /> Eventos</CardTitle>
            <Button size="sm" onClick={() => { setEventForm({ title: "", event_type: "outro", event_date: "", description: "" }); setEventDialog(true); }}><Plus className="h-4 w-4 mr-1" /> Novo</Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {events.map(e => (
              <div key={e.id} className="flex items-center justify-between rounded-lg bg-accent/50 px-3 py-2">
                <div>
                  <span className="font-medium text-sm">{e.title}</span>
                  <Badge variant="secondary" className="ml-2 text-xs">{e.event_type}</Badge>
                </div>
                <span className="text-sm text-muted-foreground">{new Date(e.event_date).toLocaleDateString("pt-BR")}</span>
              </div>
            ))}
            {events.length === 0 && <p className="text-muted-foreground text-center py-4">Nenhum evento cadastrado</p>}
          </CardContent>
        </Card>
      </div>

      <Dialog open={scheduleDialog} onOpenChange={setScheduleDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Novo Horário de Treino</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-1">
              <Label>Dia da Semana</Label>
              <Select value={String(scheduleForm.day_of_week)} onValueChange={(v) => setScheduleForm({ ...scheduleForm, day_of_week: parseInt(v) })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{dayNames.map((d, i) => <SelectItem key={i} value={String(i)}>{d}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Início</Label><Input type="time" value={scheduleForm.start_time} onChange={(e) => setScheduleForm({ ...scheduleForm, start_time: e.target.value })} /></div>
              <div className="space-y-1"><Label>Fim</Label><Input type="time" value={scheduleForm.end_time} onChange={(e) => setScheduleForm({ ...scheduleForm, end_time: e.target.value })} /></div>
            </div>
            <div className="space-y-1"><Label>Descrição</Label><Input value={scheduleForm.description} onChange={(e) => setScheduleForm({ ...scheduleForm, description: e.target.value })} /></div>
            <Button onClick={saveSchedule} className="w-full">Salvar</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={eventDialog} onOpenChange={setEventDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Novo Evento</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-1"><Label>Título</Label><Input value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Tipo</Label>
                <Select value={eventForm.event_type} onValueChange={(v) => setEventForm({ ...eventForm, event_type: v as Event["event_type"] })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{Constants.public.Enums.event_type.map(t => <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Data</Label><Input type="date" value={eventForm.event_date} onChange={(e) => setEventForm({ ...eventForm, event_date: e.target.value })} /></div>
            </div>
            <div className="space-y-1"><Label>Descrição</Label><Input value={eventForm.description} onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })} /></div>
            <Button onClick={saveEvent} className="w-full" disabled={!eventForm.title || !eventForm.event_date}>Criar Evento</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useAuth } from "@/hooks/useAuth";
import { NavLink } from "@/components/NavLink";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard, Users, Award, CreditCard, ClipboardCheck, Calendar, User, LogOut, Shield,
} from "lucide-react";

const adminItems = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
  { title: "Alunos", url: "/admin/alunos", icon: Users },
  { title: "Graduações", url: "/admin/graduacoes", icon: Award },
  { title: "Pagamentos", url: "/admin/pagamentos", icon: CreditCard },
  { title: "Presença", url: "/admin/presenca", icon: ClipboardCheck },
  { title: "Calendário", url: "/admin/calendario", icon: Calendar },
];

const studentItems = [
  { title: "Dashboard", url: "/aluno", icon: LayoutDashboard },
  { title: "Perfil", url: "/aluno/perfil", icon: User },
  { title: "Pagamentos", url: "/aluno/pagamentos", icon: CreditCard },
  { title: "Presença", url: "/aluno/presenca", icon: ClipboardCheck },
];

export function AppSidebar() {
  const { role, signOut } = useAuth();
  const items = role === "admin" ? adminItems : studentItems;

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2 px-4 py-3">
            <Shield className="h-5 w-5 text-primary" />
            <span className="font-bold text-sm">Alpha BJJ</span>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} end={item.url === "/admin" || item.url === "/aluno"} className="hover:bg-accent" activeClassName="bg-accent text-primary font-medium">
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-2">
        <Button variant="ghost" className="w-full justify-start gap-2 text-muted-foreground" onClick={signOut}>
          <LogOut className="h-4 w-4" /> Sair
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}

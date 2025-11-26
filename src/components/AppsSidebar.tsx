
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Briefcase, Headphones, Calculator, Users } from "lucide-react";

const menuItems = [
  {
    title: "Project Management",
    icon: Briefcase,
    url: "/projects",
  },
  {
    title: "Support",
    icon: Headphones,
    url: "/support",
  },
  {
    title: "Accounting",
    icon: Calculator,
    url: "/accounting",
  },
  {
    title: "CRM",
    icon: Users,
    url: "/crm",
  },
];

export function AppsSidebar() {
  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-lg font-semibold text-[#042F6B]">
            Applications
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <a href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}


import { useState } from "react";
import { LayoutDashboard, MapPin, HardHat, Settings, FileText, Building2, FileBarChart, Users, FolderKanban, ChevronDown, ChevronRight } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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
import logo from "@/assets/LOGOwithName.png"

const menuItems = [
  { title: "Dashboard", icon: LayoutDashboard, url: "/contractor" },
  { title: "Projects", icon: FolderKanban, url: "/contractor/projects" },
  { 
    title: "Departments & Roles", 
    icon: Building2, 
    url: "/departments",
    subItems: [
      { title: "Menus", url: "/departments/roles/1/settings#menus" },
      { title: "Task Management", url: "/departments/roles/1/settings#task-management" },
      { title: "Milestone Management", url: "/departments/roles/1/settings#milestone-management" },
      { title: "Project Notes", url: "/departments/roles/1/settings#project-notes" },
      { title: "Project Files", url: "/departments/roles/1/settings#project-files" },
      { title: "Task Files", url: "/departments/roles/1/settings#task-files" },
      { title: "Thumbnails", url: "/departments/roles/1/settings#thumbnails" },
      { title: "Task Notes", url: "/departments/roles/1/settings#task-notes" },
      { title: "Timesheets", url: "/departments/roles/1/settings#timesheets" },
      { title: "Reports", url: "/departments/roles/1/settings#reports" },
      { title: "Location", url: "/departments/roles/1/settings#location" },
      { title: "User Management", url: "/departments/roles/1/settings#user-management" },
      { title: "Project Management", url: "/departments/roles/1/settings#project-management" },
      { title: "System Configuration", url: "/departments/roles/1/settings#system-configuration" }
    ]
  },
  { title: "Users", icon: Users, url: "/users" },
  { 
    title: "Reports", 
    icon: FileBarChart, 
    url: "/reports",
    subItems: [
      { title: "Project Status Distribution", url: "/reports" },
      { title: "District-wise Project Distribution", url: "/reports" },
      { title: "Project-wise Status Distribution", url: "/reports" },
      { title: "Project Overdue Analysis", url: "/reports" }
    ]
  },
  { title: "Projects Map", icon: MapPin, url: "/projects-map" },
  { title: "Settings", icon: Settings, url: "/settings" },
];

export function AppContractorSidebar() {
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const handleMenuClick = (title: string, hasSubItems: boolean, e: React.MouseEvent) => {
    if (hasSubItems) {
      e.preventDefault();
      setExpandedMenu(expandedMenu === title ? null : title);
    }
  };

  const handleSectionClick = (url: string, e: React.MouseEvent) => {
    e.preventDefault();
    const [path, hash] = url.split('#');
    
    // If we're already on the correct page, just scroll
    if (location.pathname === path && hash) {
      const element = document.getElementById(hash);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      // If we're not on the correct page, navigate and then scroll
      navigate(url);
    }
  };

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <div className="flex items-center justify-center p-0">
            <img 
              src={logo} 
              alt="KITFRA Logo" 
              className="h-16 w-auto"
            />
          </div>
          <SidebarGroupContent className="mt-3">
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  {item.subItems ? (
                    <div>
                      <SidebarMenuButton 
                        asChild
                        className="w-full flex items-center justify-between"
                      >
                        <div className="flex items-center justify-between w-full">
                          <Link 
                            to={item.url}
                            className="flex items-center gap-2"
                            onClick={(e) => handleMenuClick(item.title, true, e)}
                          >
                            <item.icon />
                            <span>{item.title}</span>
                          </Link>
                          <button 
                            className="toggle-icon"
                            onClick={(e) => {
                              e.preventDefault();
                              setExpandedMenu(expandedMenu === item.title ? null : item.title);
                            }}
                          >
                            {expandedMenu === item.title ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </SidebarMenuButton>
                      {expandedMenu === item.title && (
                        <div className="ml-6 mt-2 space-y-1">
                          {item.subItems.map((subItem) => (
                            <SidebarMenuButton key={subItem.title} asChild>
                              <Link 
                                to={subItem.url}
                                className="text-sm hover:text-secondary flex items-center gap-2 py-1"
                                onClick={(e) => handleSectionClick(subItem.url, e)}
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                <span>{subItem.title}</span>
                              </Link>
                            </SidebarMenuButton>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <SidebarMenuButton asChild>
                      <Link 
                        to={item.url} 
                        className="hover:text-secondary"
                        onClick={(e) => handleMenuClick(item.title, false, e)}
                      >
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}


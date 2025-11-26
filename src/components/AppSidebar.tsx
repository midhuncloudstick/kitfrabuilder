import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  MapPin,
  HardHat,
  Settings,
  FileText,
  Building2,
  FileBarChart,
  Users,
  UsersRound,
  FolderKanban,
  ChevronDown,
  ChevronRight,
  Folder,
  Flag,
  ListChecks,
  Headset,
  Ticket,
  ScrollText,
  TriangleAlert
} from "lucide-react";

import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem
} from "@/components/ui/sidebar";
import { Item } from "@radix-ui/react-dropdown-menu";
import { useAppSelector } from "@/redux/hooks";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { getProjects } from "@/redux/slices/projectSlice";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { permission } from "process";
import { getPermissions, getRolePermissions, RolePermission } from "@/redux/slices/permissionSlice";
import { toast } from "sonner";
import logo from "@/assets/LOGOwithName.png"
import { log } from "console";

interface PermissionCategory {
  id: string;
  title: string;
  permissions: RolePermission[];
}

export function AppSidebar() {
  const user = useAppSelector((state)=>state.auth.user)
  const rolePermissions = useAppSelector((state)=>state.permission.rolePermissions)
  const projectList = useAppSelector((state) => state?.project?.projects);
    const permissions = useAppSelector((state)=>state.permission?.permissions)
    const showUser = user?.role?.access_control==="Admin_level"
    const showReport = permissions["Report View"]?.find((permission) => permission?.Permissions.name === "can view reports")?.permission
    const showdepart = permissions['Department Management']?.find((permission)=>permission?.Permissions?.name=="can access departments")?.permission
    const showRegion = permissions["Region Management"]?.find((permission) => permission?.Permissions.name === "can list regions")?.permission
      const canAccessUsers = permissions["User Management"]?.find((permission) => permission?.Permissions.name === "can access users")?.permission

  const canViewProjectDetial = permissions["Project Management"]?.find((permission)=>permission?.Permissions?.name=="can view project details")?.permission
  const [search,SetSearch]=useState("")

console.log("projectList", projectList);
  const { Trash, ...ProjectListwithoutTrash } = projectList;
  


  // Flatten and filter the projects
const filteredProjects = Object.entries(ProjectListwithoutTrash).reduce((acc, [status, projects]) => {
  const matchingProjects = projects.filter(({ project }) =>
    project?.name?.toLowerCase().includes(search.toLowerCase())
  );
  if (matchingProjects.length) acc[status] = matchingProjects;
  return acc;
}, {} as Record<string, { project: any }[]>);



  const dispatch = useDispatch<AppDispatch>();


  const getProjectsData = async () => {
    try {
      await dispatch(getProjects()).unwrap();
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    }
  };

  // Accepts the full backend project object
const generateProjectSubItems = (projectData: Record<string, { project: any }[]>) => {
  const allProjects = Object.values(projectData).flat(); // Merge all status arrays

  return allProjects.map(({ project }) => ({
     title: (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="truncate max-w-[180px] inline-block">
            {project.name.length > 15 
              ? `${project.name.substring(0, 15)}...`
              : project.name}
          </span>
        </TooltipTrigger>
        {project.name.length > 15 && (
          <TooltipContent className="!z-[9999] max-w-[400px]">
            <p className="break-words">{project.name}</p>
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  ),
    url: `/projects/${project.ID}`,
    subItems: [
      {
        title: "Project Information",
        url: `/projects/${project.ID}#project-information`,
        icon: Folder,
      },
      {
        title: "Project Files",
        url: `/projects/${project.ID}#project-files`,
        icon: Folder,
      },
      {
        title: "Project Milestones",
        url: `/projects/${project.ID}#project-milestones`,
        icon: Flag,
      },
      {
        title: "Staffs",
        url: `/projects/${project.ID}#staff-table`,
        icon: UsersRound,
      },
      // {
      //   title: "Project Tasks",
      //   url: `/projects/${project.ID}#project-tasks`,
      //   icon: ListChecks,
      // },
      {
        title: "Project Issues",
        url: `/projects/${project.ID}#project-issues`,
        icon: TriangleAlert,
      },
    ],
  }));
};

 useEffect(() => {
    getProjectsData();
  }, [dispatch]);





 


  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);
  const [Menus, setMenus] = useState<string[]>([]);
  const location = useLocation();
  const navigate = useNavigate();
  const {roleId} =useParams<{roleId: string}>();
  


  const handleSectionClick = (url: string, e: React.MouseEvent) => {
    e.preventDefault();
    const [path, hash] = url.split("#");
  
    if (location.pathname === path && hash) {
      const element = document.getElementById(hash);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      } else {
        setTimeout(() => {
          const el = document.getElementById(hash);
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
    } else {
      navigate(path + (hash ? `#${hash}` : ""));
    }
  };
  
  const getPermissionById = async () => {
    try {
      if(localStorage.getItem("token")&&localStorage.getItem("userid")){
      await dispatch(getPermissions(Number(user?.role_id))).unwrap();

      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getPermissionById();
  }, [user?.role_id]);
  
  const [permissionCategories, setPermissionCategories] = useState<PermissionCategory[]>([]);
  
  useEffect(() => {
    if (rolePermissions) {
      const flatPermissions = Object.values(rolePermissions).flat();
      
      const categories: PermissionCategory[] = Object.entries(rolePermissions).map(
        ([type, permissions]) => {
          const id = type.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
          return {
            id,
            title: type,
            permissions: permissions,
          };
        }
      );
      setPermissionCategories(categories);
    }
  }, [rolePermissions]);

  const toggleMenu = (title: string) => {

    setExpandedMenus((prev) => {
      if (prev.includes(title)) {
        return prev.filter((item) => item !== title);
      } else {
        return [...prev, title];
      }
    });
  };

  const renderMenuItems = (items: any[], level = 0) => {
    return items.map((item, index) => {
      if (item.component) {
        return (
          <div className="" key={`custom-component-${index}`}>
            {item.component}
          </div>
        );
      }
    return item.subItems ? (
  <div key={`${item.title}-${index}`}>
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        className="w-full  flex items-center justify-between"
      >
        <div className="flex items-center justify-between w-full">
          <Link
            to={item.url}
            className={`flex items-center ${expandedMenus.includes(item.url) && "font-bold"} gap-2 flex-1`}
            onClick={(e) => {
              if (item.url&&canViewProjectDetial) {
                navigate(item.url);
              }
            }}
          >
            {item.icon && <item.icon className="h-4 w-4 line-clamp-1" />}
            <span className="">{item.title}</span>
          </Link>
          {/* Conditional rendering of the toggle button */}
          {(item.url === "/departments#Roles" && location.pathname.startsWith("/departments/roles/")) ||
           (item.subItems && item.url !== "/departments#Roles") ? (
            <button
              className="toggle-icon p-2 hover:bg-accent rounded-md"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleMenu(item.url);
              }}
            >
              {expandedMenus.includes(item.url) ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          ) : null}
        </div>
      </SidebarMenuButton>
    </SidebarMenuItem>

    {expandedMenus.includes(item.url) && (
      <ul className={`ml-${level > 0 ? "8" : "6"} ${level > 0 ? "bg-slate-100 dark:bg-gray-800 rounded" : ""} mt-2 space-y-1`}>
        {renderMenuItems(item.subItems, level + 1)}
      </ul>
    )}
  </div>
) : (
  <SidebarMenuItem key={`${item.title}-${index}`}>
    <SidebarMenuButton asChild>
      <Link
        to={item.url}
        className="text-sm hover:text-secondary flex items-center gap-2 py-1"
        onClick={(e) => {
          if (item.url.includes("#")) {
            handleSectionClick(item.url, e);
          }
        }}
      >
        {item.icon && <item.icon className="h-4 w-4" />}
        <span>{item.title}</span>
      </Link>
    </SidebarMenuButton>
  </SidebarMenuItem>
);
  
    });
  };

  const menuItems = [
   ...( [{ title: "Dashboard", icon: LayoutDashboard, url: "/" }]),
    {
      title: "Projects",
      icon: FolderKanban,
      url: "/projects",
      subItems: [
        {
          title: "", // Search input field
          url: "",
          component: (
            <div className="px-2 py-1">
              <input
                type="text"
                value={search}
                onChange={(e) => SetSearch(e.target.value)}
                placeholder="Search projects..."
                className="w-full px-3 py-1 text-sm bg-card border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
              />
            </div>
          ),
        },
        {
          title: "",
          url: "",
         component:(
        <div className="2xl:max-h-[480px] max-h-[178px] overflow-y-auto pr-1 custom-scroll">
          {renderMenuItems(generateProjectSubItems(search ? filteredProjects : ProjectListwithoutTrash), 1)}
        </div>
      ) 
        },
      ]
    },
    ...(showdepart ? [{
      title: "Departments & Roles",
      icon: Building2,
      url: "/departments",
      subItems: [
        {
          title: "Role permissions",
          url: "/departments#Roles",
          subItems:permissionCategories?.map((permiss)=>({"title":permiss?.title,"url": `/departments/roles/${roleId}/settings#${permiss.id}`}))
        }
        

      ]
    }] : []),
    ...(canAccessUsers ? [{ title: "Users", icon: Users, url: "/users" }] : []),
    ...(showReport ? [{
      title: "Reports",
      icon: FileBarChart,
      url: "/reports",
      subItems: [
        {
          title: "Project Status Distribution",
          url: "/reports#project-status-distribution"
        },
        {
          title: "District-wise Project Distribution",
          url: "/reports#district-wise-distribution"
        },
        {
          title: "Project-wise Status Distribution",
          url: "/reports#project-wise-distribution"
        },
        {
          title: "Project Overdue Analysis",
          url: "/reports#project-overdue-analysis"
        }
      ]
    }] : []),
    ...([{ title: "Projects Map", icon: MapPin, url: "/projects-map" }]),
    ...(showRegion ? [{ title: "Manage Regions", icon: MapPin, url: "/regions" }] : []),
    
  ];

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace("#", "");
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        setTimeout(() => {
          const delayedEl = document.getElementById(id);
          if (delayedEl) delayedEl.scrollIntoView({ behavior: "smooth" });
        }, 300);
      }
    }
  }, [location]);
  

  useEffect(() => {
    const pathSegments = location.pathname.split("/").filter(Boolean); // Remove empty strings
    const newExpandedMenus: string[] = [];

    if (pathSegments.length > 0) {
      // Always expand the root path segment, e.g., "/departments" for "/departments/roles/..."
      newExpandedMenus.push(`/${pathSegments[0]}`);

      if (pathSegments[0] === "departments" && pathSegments[1] === "roles" && pathSegments[2]) {
        // If we are on a role settings page, expand the "Departments & Roles" main menu
        // And the "Role permissions" submenu
        newExpandedMenus.push("/departments#Roles"); // URL of "Role permissions"

        // If there's a hash, expand the corresponding permission category
        if (location.hash) {
          newExpandedMenus.push(location.pathname + location.hash);
        }
      } else {
        // For other paths, expand the current full path if it's not a hash navigation
        // And if the path has more than 2 segments (e.g., /users/1)
        if (pathSegments.length > 1) {
            newExpandedMenus.push(location.pathname);
        }
      }
    }

    // Use a Set to ensure unique entries before converting back to array
    setExpandedMenus(Array.from(new Set(newExpandedMenus)));
  }, [location]); // Re-run when location changes

  return (
    <Sidebar className="bg-card">
      <SidebarContent className="bg-sidebar h-full">
        <SidebarGroup>
          <div className="flex items-center justify-center p-0">
            <img
              src={logo}
              alt="KITFRA Logo"
              className="h-10 w-[80%] py-0 mt-1"
            />
          </div>
          <SidebarGroupContent className="mt-3">
            <SidebarMenu>{renderMenuItems(menuItems)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
import React, { useEffect, useState, useRef } from "react";

// ⚡ Iconify for all icons
import { Icon } from "@iconify/react";

// React + Redux
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAppSelector } from "@/redux/hooks";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { getProjects } from "@/redux/slices/projectSlice";
import { getPermissions, RolePermission } from "@/redux/slices/permissionSlice";

// Floating UI
import {
  useFloating,
  offset,
  flip,
  shift,
  autoUpdate,
  FloatingPortal,
} from "@floating-ui/react";

// Logo
import logo from "@/assets/LOGOwithName.png";
import { ChevronDown } from "lucide-react";

interface MenuItem {
  title: string | React.ReactNode;
  icon?: string; // Iconify icon name
  url: string;
  subItems?: MenuItem[];
  component?: React.ReactNode;
}

interface PermissionCategory {
  id: string;
  title: string;
  permissions: RolePermission[];
}

/* -------------------------------------------------------------------------- */
/* ----------------------------- HoverDropdown ------------------------------ */
/* -------------------------------------------------------------------------- */
const HoverDropdown: React.FC<any> = ({
  item,
  location,
  handleSectionClick,
  renderSubMenu,
  navigate,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);

  const OPEN_DELAY = 50;
  const CLOSE_DELAY = 200;

  const floatingMain = useFloating({
    placement: "bottom-start",
    middleware: [offset(4), flip(), shift()],
    whileElementsMounted: autoUpdate,
  });

  const { refs: mainRefs, floatingStyles: mainFloatingStyles } = floatingMain;

  const handleMouseEnter = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setTimeout(() => setIsOpen(true), OPEN_DELAY);
  };

  const handleMouseLeave = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);

    closeTimer.current = window.setTimeout(
      () => setIsOpen(false),
      CLOSE_DELAY
    ) as unknown as number;
  };

  const isActive =
    location.pathname.startsWith(item.url) && item.url !== "/";

  return (
    <div className="h-full" onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      <Link
        to={item.url}
        ref={mainRefs.setReference}
        className={`flex items-center rounded px-4 h-full hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm font-medium ${
          isActive ? "border-b-2 border-blue-600 text-blue-600" : ""
        }`}
        onClick={(e) => {
          if (item.subItems) {
            e.preventDefault();
            handleSectionClick(item.url, e);
          }
        }}
      >
        <span className="flex items-center gap-1">
          {item.icon && <Icon icon={item.icon} className="h-4 w-4" />}
          {item.title}
                    {item.subItems && <ChevronDown className="h-3 w-3 ml-1" />}

        </span>
      </Link>

      {item.subItems && isOpen && (
        <div
          ref={mainRefs.setFloating}
          style={mainFloatingStyles}
          className="mt-1 bg-white dark:bg-gray-800 shadow-lg rounded-md border border-gray-200 dark:border-gray-700 min-w-[250px] p-2 z-50"
        >
          {item.subItems.map((subItem: MenuItem, index: number) => {
            if (subItem.component) return <React.Fragment key={index}>{subItem.component}</React.Fragment>;

            return (
              <Link
                key={subItem.url}
                to={subItem.url}
                className="flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
                onClick={(e) => {
                  if (subItem.url.includes("#")) {
                    handleSectionClick(subItem.url, e);
                  }
                }}
              >
                {subItem.icon && <Icon icon={subItem.icon} className="h-4 w-4" />}
                {subItem.title}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* ----------------------- Project List Floating Menu ----------------------- */
/* -------------------------------------------------------------------------- */

const ProjectListContent: React.FC<any> = ({
  projectData,
  search,
  handleSectionClick,
  navigate,
}) => {
  const [activeProject, setActiveProject] = useState<any>(null);
  const leaveTimer = useRef<number | null>(null);

  const floatingNested = useFloating({
    placement: "right-start",
    middleware: [offset(8), flip(), shift()],
    whileElementsMounted: autoUpdate,
  });

  const { refs: nestedRefs, floatingStyles: nestedFloatingStyles } =
    floatingNested;

  const clearTimer = () => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
  };

  const startTimer = () => {
    leaveTimer.current = window.setTimeout(
      () => setActiveProject(null),
      200
    ) as unknown as number;
  };

  const allProjects = Object.values(projectData).flat();

  return (
    <div className="max-h-[300px] overflow-y-auto custom-scroll space-y-0.5">
      {allProjects.map(({ project }: any) => {
        const submenu = [
          {
            title: "Project Information",
            url: `/projects/${project.ID}#project-information`,
            icon: "material-symbols:info-outline",
          },
          {
            title: "Project Files",
            url: `/projects/${project.ID}#project-files`,
            icon: "material-symbols:folder-open-outline-rounded",
          },
          {
            title: "Project Milestones",
            url: `/projects/${project.ID}#project-milestones`,
            icon: "hugeicons:flag-01",
          },
          {
            title: "Staffs",
            url: `/projects/${project.ID}#staff-table`,
            icon: "teenyicons:users-outline",
          },
          {
            title: "Project Issues",
            url: `/projects/${project.ID}#project-issues`,
            icon: "hugeicons:warning-01",
          },
        ];

        return (
          <div
            key={project.ID}
            onMouseEnter={() => {
              clearTimer();
              setActiveProject(project.ID);
            }}
            onMouseLeave={startTimer}
          >
            <div
              ref={activeProject === project.ID ? nestedRefs.setReference : null}
              className={`flex items-center justify-between px-3 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md ${
                activeProject === project.ID ? "bg-gray-100 dark:bg-gray-700" : ""
              }`}
            >
              <span className="truncate max-w-[150px]">{project.name}</span>
              <Icon icon="material-symbols:chevron-right" className="w-4 h-4 text-gray-500" />
            </div>

            {activeProject === project.ID && (
              <FloatingPortal>
                <div
                  ref={nestedRefs.setFloating}
                  style={nestedFloatingStyles}
                  className="bg-white dark:bg-gray-800 shadow-xl rounded-md border border-gray-200 dark:border-gray-700 p-1 min-w-[220px]"
                  onMouseEnter={clearTimer}
                  onMouseLeave={startTimer}
                >
                  {submenu.map((s) => (
                    <Link
                      key={s.url}
                      to={s.url}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
                      onClick={(e) => handleSectionClick(s.url, e)}
                    >
                      <Icon icon={s.icon} className="h-4 w-4" />
                      {s.title}
                    </Link>
                  ))}
                </div>
              </FloatingPortal>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* ------------------------------ Main Component ----------------------------- */
/* -------------------------------------------------------------------------- */

export function AppSubHeader() {
  const { user, projectList, rolePermissions, permissions } = useAppSelector(
    (s) => ({
      user: s.auth.user,
      projectList: s.project.projects,
      rolePermissions: s.permission.rolePermissions,
      permissions: s.permission.permissions,
    })
  );

  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const navigate = useNavigate();

  const [search, SetSearch] = useState("");

  const showdepart = permissions?.["Department Management"]?.find(
    (p: any) => p?.Permissions?.name === "can access departments"
  )?.permission;

  const showReport = permissions?.["Report View"]?.find(
    (p: any) => p?.Permissions?.name === "can view reports"
  )?.permission;

  const canAccessUsers = permissions?.["User Management"]?.find(
    (p: any) => p?.Permissions?.name === "can access users"
  )?.permission;

  const showRegion = permissions?.["Region Management"]?.find(
    (p: any) => p?.Permissions?.name === "can list regions"
  )?.permission;

  const { Trash, ...ProjectListWithoutTrash } = projectList || {};

  const filteredProjects = Object.entries(
    ProjectListWithoutTrash || {}
  ).reduce((acc: any, [status, list]) => {
    const matches = list.filter(({ project }: any) =>
      project.name?.toLowerCase().includes(search.toLowerCase())
    );
    if (matches.length) acc[status] = matches;
    return acc;
  }, {});

  const handleSectionClick = (url: string, e: React.MouseEvent) => {
    e.preventDefault();
    const [path, hash] = url.split("#");

    if (location.pathname === path && hash) {
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
      }, 50);
    } else {
      navigate(path + (hash ? `#${hash}` : ""));
    }
  };

  /* ------------------------- Menu Items With Iconify ------------------------ */

  const menuItems: MenuItem[] = [
    {
      title: "Dashboard",
      icon: "material-symbols:dashboard-outline-rounded",
      url: "/",
    },
    {
      title: "Projects",
      icon: "uil:suitcase",
      url: "/projects",
      subItems: [
        {
          title: "",
          url: "",
          component: (
            <div className="px-2 py-1 sticky top-0 bg-white dark:bg-gray-800">
              <input
                type="text"
                value={search}
                onChange={(e) => SetSearch(e.target.value)}
                placeholder="Search projects..."
                className="w-full px-3 py-1 text-sm bg-card border border-gray-300 rounded-md"
              />
            </div>
          ),
        },
        {
          title: "Project List",
          url: "#",
          component: (
            <ProjectListContent
              projectData={search ? filteredProjects : ProjectListWithoutTrash}
              search={search}
              handleSectionClick={handleSectionClick}
              navigate={navigate}
            />
          ),
        },
      ],
    },
    {
      title: "Projects Map",
      icon: "material-symbols:map-outline",
      url: "/projects-map",
    },
    ...(showdepart
      ? [
          {
            title: "Departments & Roles",
            icon: "hugeicons:office",
            url: "/departments",
          },
        ]
      : []),
    ...(canAccessUsers
      ? [
          {
            title: "Users",
            icon: "teenyicons:users-outline",
            url: "/users",
          },
        ]
      : []),
    ...(showReport
      ? [
          {
            title: "Reports",
            icon: "mdi:report-line",
            url: "/reports",
          },
        ]
      : []),
    ...(showRegion
      ? [
          {
            title: "Manage Regions",
            icon: "hugeicons:global-editing",
            url: "/regions",
          },
        ]
      : []),
  ];

  return (
    <nav className="border-b border-gray-200 dark:border-gray-700 bg-[#EDF0F3] dark:bg-gray-900 shadow-sm sticky top-[64px] z-20 h-12 !py-2">
      <div className="max-w-screen-xl mx-auto flex items-center justify-center h-full">
        <div className="flex items-center h-full space-x-5">
          {menuItems.map((item) =>
            item.subItems ? (
              <HoverDropdown
                key={item.url}
                item={item}
                location={location}
                handleSectionClick={handleSectionClick}
                renderSubMenu={() => null}
                navigate={navigate}
              />
            ) : (
              <Link
                key={item.url}
                to={item.url}
                className={`flex items-center px-4 h-full text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 rounded ${
                  location.pathname.startsWith(item.url) &&
                  item.url !== "/"
                    ? "border-b-2 border-blue-600 text-blue-600"
                    : ""
                }`}
              >
                {item.icon && <Icon icon={item.icon} className="h-4 w-4 mr-1" />}
                {item.title}
                
              </Link>
            )
          )}
        </div>
      </div>
    </nav>
  );
}

export default AppSubHeader;

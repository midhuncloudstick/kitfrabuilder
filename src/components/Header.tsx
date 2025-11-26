import { useEffect, useState, useRef } from "react";
import {
  Moon,
  Sun,
  User,
  Settings,
  LogOut,
  Search,
  CircleUser,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../hooks/useTheme";
import { useAppSelector } from "@/redux/hooks";
import { AppDispatch } from "@/redux/store";
import { useDispatch } from "react-redux";
import { logoutUser } from "@/redux/slices/authSlice";
import { golabsreach, SearchData } from "@/redux/slices/dashBoardSlice";
import { useIsMobile } from "@/hooks/use-mobile";

interface HeaderProps {
  // Removed unused props
}

const Header = ({ }: HeaderProps) => {
  const userData = useAppSelector((state) => state?.auth?.user);
  const { theme, setTheme } = useTheme();
  const isMobile = useIsMobile();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchData | null>(null);
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] = useState(false);
  // State for search expansion
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const apiBaseUrl = import.meta.env.VITE_VUE_APP_DEV_URL;
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const searchData = useAppSelector((state) => state?.dashboard?.searchData);

  // Close search dropdown and collapse input when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchDropdownOpen(false);
        if (!isMobile) {
          setIsSearchExpanded(false); // Collapse search input on outside click
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMobile]);

  const handleLogout = async (e: React.FormEvent) => {
    e.preventDefault();
    const userid = localStorage.getItem("userid");

    if (!userid) {
      toast.error("User ID not found.");
      return;
    }

    try {
      await dispatch(logoutUser(Number(userid))).unwrap();
      toast.success("Logged out successfully");

      localStorage.removeItem("token");
      localStorage.removeItem("userid");
      localStorage.setItem("theme", "light");

      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Logout failed. Please try again.");
    }
  };

  const handleSecurity = () => {
    navigate("/settings");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery) {
      toast.info(`Searching for: ${searchQuery}`);
      // Optionally navigate to a search results page
    }
  };

  const getSearchData = async () => {
    try {
      await dispatch(golabsreach(searchQuery)).unwrap();
    } catch (error) {
      console.error("Error fetching search data:", error);
    }
  };

  const handleResultClick = (path: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(path);
    setSearchQuery("");
    setIsSearchDropdownOpen(false);
    // Collapse search input after clicking a result on desktop
    if (!isMobile) {
      setIsSearchExpanded(false);
    }
  };

  useEffect(() => {
    if (searchQuery) {
      const controller = new AbortController();
      const delayDebounce = setTimeout(() => {
        getSearchData();
      }, 400);
      return () => {
        controller.abort();
        clearTimeout(delayDebounce);
      };
    } else {
      setIsSearchDropdownOpen(false);
      setSearchResults(null);
    }
  }, [searchQuery]);

  useEffect(() => {
    if (searchData) {
      setSearchResults(searchData);
      if (searchQuery) {
        setIsSearchDropdownOpen(true);
      }
    }
  }, [searchData]);

  const handleSearchIconClick = () => {
    if (!isMobile) {
      setIsSearchExpanded(prev => !prev);
    } else {
      // On mobile, just toggle the expansion, which will show the input field
      setIsSearchExpanded(prev => !prev);
    }

    if (!isSearchExpanded && searchQuery && searchResults) {
      setIsSearchDropdownOpen(true);
    }
    // If collapsing and no query, ensure dropdown closes
    if (isSearchExpanded && !searchQuery) {
      setIsSearchDropdownOpen(false);
    }
  };


  return (
    <header className="w-full px-4 sm:px-6 2xl:!px-[130px] py-3 bg-card border-b sticky top-0 z-40">
      <div className="flex items-center justify-between">
        {/* Left section: Welcome Text */}
        <div className="flex-1 flex items-center gap-1 text-lg font-medium text-gray-700 dark:text-gray-300">
          Welcome Back, {userData?.username || "Admin"},<span><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 128 128"><path fill="#ffca28" d="M93.3 60c.2.3.7.1.7-.2c.6-5.4 2.2-20.3 12.8-23.5c3.4-1 6.8 1.4 7.2 4.5c.7 5-5 17.9-4.5 29.7c.1 1.9 3.3 22-5.2 33.9s-28.7 24-48.8 5.6c-10.4-9.5-10.4-13.3-23.3-26.6c-2.6-2.6-13-14-15.8-17.5c-3.7-4.7 2.2-10.9 6.7-7.7c2.1 1.5 20.7 17.1 21.4 17.8c1.4 1.2 3.1-.5 2.1-1.7c-11.4-15-22.4-28.5-25.4-33.7s4.2-10.8 8.4-6.3c2.9 3 24.4 28.1 25.4 29.2s2.7-.3 2.1-1.7c-.7-1.3-18.1-31.6-21.2-38.5c-2.7-6.1 6.3-11.8 10.5-5.5c3.4 5 22.4 36.6 23.1 37.7c.9 1.6 2.9.6 2.1-1.2C71 53 59.3 21 58.4 17.7c-1.6-5.8 6.7-10.6 10.6-4c5.3 9.1 15.8 36.9 24.3 46.3" /><defs><path id="SVGTXYnub2S" d="M93.3 60c.2.3.7.1.7-.2c.6-5.4 2.2-20.3 12.8-23.5c3.4-1 6.8 1.4 7.2 4.5c.7 5-5 17.9-4.5 29.7c.1 1.9 3.3 22-5.2 33.9s-28.7 24-48.8 5.6c-10.4-9.5-10.4-13.3-23.3-26.6c-2.6-2.6-13-14-15.8-17.5c-3.7-4.7 2.2-10.9 6.7-7.7c2.1 1.5 20.7 17.1 21.4 17.8c1.4 1.2 3.1-.5 2.1-1.7c-11.4-15-22.4-28.5-25.4-33.7s4.2-10.8 8.4-6.3c2.9 3 24.4 28.1 25.4 29.2s2.7-.3 2.1-1.7c-.7-1.3-18.1-31.6-21.2-38.5c-2.7-6.1 6.3-11.8 10.5-5.5c3.4 5 22.4 36.6 23.1 37.7c.9 1.6 2.9.6 2.1-1.2C71 53 59.3 21 58.4 17.7c-1.6-5.8 6.7-10.6 10.6-4c5.3 9.1 15.8 36.9 24.3 46.3" /></defs><clipPath id="SVGOde5adtf"><use href="#SVGTXYnub2S" /></clipPath><g fill="#faa700" clip-path="url(#SVGOde5adtf)"><path d="M91.2 60.2c-12.4 10.1-17.9 24.5-7.7 39.5c.9 1.3 2.8.1 2-1.4c-4.2-7.5-7.3-21 7.2-35.1c1.7.8 3.7-.9 3.8-2.4c1.1-9.4 2.2-17.2 9.2-21.6c2.7-1.7 6.2-.5 6.4 3.6c0 0 2.2.2 3.1.3c.5-2.1 1.5-5.9 1.5-6s-11.8-4.5-11.8-4.5L94.6 42.8zm-20-4.1c1.4-.7 2.6-1.8 2-3.3c-.6-1.6-11.7-31.8-12.4-34.1c-1.4-4.2 2.1-7.5 5.2-6.1c1.7.8 2.5-1.9 1.6-2.3s-3-2.3-7.2-.2c-7.5 3.8-3.1 12.2-1.1 17.1s11.9 28.9 11.9 28.9m-14.5 7.5c1.7-1.2 3-2.2 1.5-4.6c-1-1.6-17.9-32.3-19.6-35.3c-2.5-4.3 2.7-8.1 5.6-5.4c1.3 1.2 3.3-1.4 2.3-2.4s-4.5-3.9-8.9-1s-4.5 6.4-3.9 7.9c.5 1.5 23 40.8 23 40.8m-10 12.3c1.2-1.8 2-2.7.3-5S25.1 42.2 24 40.7c-2.8-3.7 1.3-6.9 3.3-5.8c1.9 1.1 3-2 1.4-2.8s-4.2-1.7-6.6 0s-3.8 5.2-3.4 7.2c.3 2 28 36.6 28 36.6" /><path d="M92.8 113.6c-16.2 7.7-28.3 1.7-36.1-5.9c-8.9-8.7-13.1-16.7-19-22.1c-2-1.9-17.8-18.7-19.7-21.6c-1.5-2.4 1.5-6.5 4.8-4.2c2.1 1.4 3.1-1.6 1.7-2.4s-4.5-2.5-7.8 0c-3.3 2.4-3.4 6.7-2.6 8.1s49.4 57.2 49.4 57.2l19.8-.5l10.6-6.5z" /></g><defs><use href="#SVGTXYnub2S" id="SVGdNmDqbHG" /></defs><clipPath id="SVG4O03hchm"><use href="#SVGdNmDqbHG" /></clipPath><g fill="#b55e19" clip-path="url(#SVG4O03hchm)"><path d="M111.5 36c.5 1.3 1.1 3.6.5 6.7c-2.3 11.6-6.1 18.4-4.9 30.9c2.2 24-6.2 42.2-35.1 45.8c-2.9.4-2.1 2.6-.6 2.4c.7-.1 21.3-3.8 21.3-3.8s19.1-16.3 19.1-16.5s4.8-62.4 4.8-62.4zm-50-25.5c1.3.2 4.1 1.3 6.1 5.2s11.8 26.4 13.1 28.8s6.6 14.3 10.9 17.9c1.4 1.1 2.1-.8 2.1-.8l.1-3.1L70.6 5.7l-7.7.3zm9.7 45.6c-1.9.9-3.3 1.7-4.7-.5C65.6 54 55.9 37.4 43.7 18c-1-1.5-3.3-2.8-5.1-2.1c-1.8.8-2.2-1.5-1.3-2s6.5-3.6 10.3 2.8s23.6 39.4 23.6 39.4m-14.5 7.5c-1.5 1.1-3 2.5-4.9.2c-1.8-2.2-22.3-26.6-23.5-28.1s-3.7-2.8-5.6-1.6c-1.3.8-2.5-1.6-1.7-2.2s5.3-4.6 8.3-1.2s27.4 32.9 27.4 32.9m-10 12.3c-1.3 1.4-2.7 2.2-4.6.8S23.2 61 22.1 60s-4.3-2.5-6.7-.1c-.9.9-2.5-.6-1.6-1.5c.9-1 5.8-6 9.7-2.7s23.2 20.2 23.2 20.2" /></g><path fill="#b0bec5" d="M10.6 81.3c3.1 9.2 7.8 14.9 15.5 20.1c1.4 1 .6 3-1 2.3c-7.2-2.9-15.2-9.3-17.1-22c-.3-1.7 2.1-2 2.6-.4m6-5.5c3.1 9.2 7.8 14.9 15.5 20.1c1.4 1 .6 3-1 2.3c-7.2-2.9-15.2-9.3-17.1-22c-.2-1.7 2.1-2 2.6-.4m76.9-41.2c-2.4-9.4-6.8-15.4-14.1-21c-1.4-1-.4-3 1.2-2.3c7 3.3 14.6 10.3 15.6 23.1c.1 1.7-2.3 1.9-2.7.2m6.5-4.8c-2.4-9.4-6.8-15.4-14.1-21c-1.4-1-.4-3 1.2-2.3c7 3.3 14.6 10.3 15.6 23.1c.1 1.6-2.2 1.8-2.7.2" /></svg></span>
        </div>

        {/* Right section: Search, Theme Toggle, User Dropdown */}
        <div className="flex items-center justify-end space-x-2">

          {/* Search with Expanding Input */}
          <div
            className="relative flex items-center h-9"
            ref={searchRef}
            onMouseEnter={() => !isMobile && setIsSearchExpanded(true)}
            onMouseLeave={() => {
              // Only collapse if dropdown is closed AND input is empty
              if (!isMobile && !isSearchDropdownOpen && !searchQuery && document.activeElement !== document.getElementById('header-search-input')) {
                setIsSearchExpanded(false);
              }
            }}
          >
            <form onSubmit={handleSearchSubmit} className="relative flex items-center h-full">

              {/* Search Icon button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={handleSearchIconClick}
                className="rounded-full flex-shrink-0 z-10" // z-10 to ensure it's always clickable
                type="button"
              >
                <Search className="h-5 w-5 text-gray-500 dark:text-gray-400" />
              </Button>

              {/* Search Input field */}
              <Input
                id="header-search-input"
                type="search"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value === "") setIsSearchDropdownOpen(false);
                }}
                onFocus={() => {
                  setIsSearchExpanded(true);
                  if (searchQuery && searchResults) setIsSearchDropdownOpen(true);
                }}
                onBlur={() => {
                  // Delay the collapse slightly to allow dropdown click
                  setTimeout(() => {
                    if (!isMobile && !isSearchDropdownOpen && !searchQuery) {
                      setIsSearchExpanded(false);
                    }
                  }, 150);
                }}
                className={`
                          absolute right-0 pl-3 pr-8 w-64 mr-1 h-9
                          transition-all duration-300 ease-in-out transform origin-right
                          ${isMobile || isSearchExpanded ? 'translate-x-0 opacity-100 visible' : 'translate-x-full opacity-0 invisible'}
                      `}
                style={{
                  // On desktop, adjust positioning for smooth reveal
                  right: isSearchExpanded && !isMobile ? '40px' : '0', // Shift left by icon width + padding
                  width: isSearchExpanded && !isMobile ? '250px' : '0', // Set the desired expanded width
                }}
              />
            </form>

            {/* Search Dropdown Results */}
            {isSearchDropdownOpen && searchResults && (
              <div className="absolute top-full right-0 z-50 mt-4 min-w-80 max-w-2xl max-h-[400px] overflow-y-auto rounded-lg border bg-popover shadow-xl">
                <div className="divide-y divide-border/50">

                  {/* Projects Section */}
                  {searchResults.Project?.length > 0 && (
                    <div className="py-2">
                      <div className="sticky top-0 bg-popover px-3 py-1.5">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Projects</h3>
                      </div>
                      <div className="space-y-1 px-1">
                        {searchResults.Project.map((project) => (
                          <button
                            key={`project-${project.project_id}`}
                            onClick={(e) => handleResultClick(`/projects/${project.project_id}`, e)}
                            className="flex w-full items-center gap-3 rounded-md p-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                          >
                            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-green-50 text-green-600">
                              <SearchFileIcon />
                            </div>
                            <div className="flex-1 truncate">
                              <div className="font-medium">{project.name}</div>
                              <div className="truncate text-xs text-muted-foreground">{project.address}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tasks Section */}
                  {searchResults.Task?.length > 0 && (
                    <div className="py-2">
                      <div className="sticky top-0 bg-popover px-3 py-1.5">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tasks</h3>
                      </div>
                      <div className="space-y-1 px-1">
                        {searchResults.Task.map((task) => (
                          <button
                            key={`task-${task.task_id}`}
                            onClick={(e) => handleResultClick(`/projects/${task.project_id}/milestone/${task?.milestone_id}/tasks/${task.task_id}`, e)}
                            className="flex w-full items-center gap-3 rounded-md p-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                          >
                            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-100 text-blue-600">
                              <SearchListIcon />
                            </div>
                            <div className="flex-1 truncate">
                              <div className="font-medium">{task.task_name}</div>
                              <div className="text-xs text-muted-foreground">Project ID: {task.project_id}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SubTasks Section */}
                  {searchResults.SubTask?.length > 0 && (
                    <div className="py-2">
                      <div className="sticky top-0 bg-popover px-3 py-1.5">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sub-Tasks</h3>
                      </div>
                      <div className="space-y-1 px-1">
                        {searchResults.SubTask.map((subtask) => (
                          <button
                            key={`subtask-${subtask.subtask_id}`}
                            onClick={(e) => handleResultClick(`/projects/${subtask.project_id}/milestone/${subtask?.milestone_id}/tasks/${subtask.task_id}/subtasks/${subtask.subtask_id}`, e)}
                            className="flex w-full items-center gap-3 rounded-md p-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                          >
                            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-orange-100 text-orange-600">
                              <SearchSubTaskIcon />
                            </div>
                            <div className="flex-1 truncate">
                              <div className="font-medium">{subtask.subtask_name}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Milestones Section */}
                  {searchResults.Milestone?.length > 0 && (
                    <div className="py-2">
                      <div className="sticky top-0 bg-popover px-3 py-1.5">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Milestones</h3>
                      </div>
                      <div className="space-y-1 px-1 ">
                        {searchResults.Milestone.map((milestone) => (
                          <button
                            key={`milestone-${milestone.project_id}-${milestone.title}`}
                            onClick={(e) => handleResultClick(`/projects/${milestone.project_id}`, e)}
                            className="flex w-full items-center gap-3 rounded-md p-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                          >
                            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-purple-100 text-purple-600">
                              <SearchMilestoneIcon />
                            </div>
                            <div className="flex-1 truncate">
                              <div className="font-medium">{milestone.title}</div>
                              <div className="text-xs text-muted-foreground">Project: {milestone.project_name}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* No Results */}
                  {!searchResults.Project?.length &&
                    !searchResults.Task?.length &&
                    !searchResults.Milestone?.length &&
                    !searchResults.SubTask?.length && (
                      <div className="flex flex-col items-center justify-center p-6 text-center">
                        <Search className="h-8 w-8 text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">No results found</p>
                        <p className="text-xs text-muted-foreground mt-1">Try different keywords</p>
                      </div>
                    )}
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-full text-cyan-500 hover:text-cyan-600 dark:text-cyan-400 dark:hover:text-cyan-500"
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>

          <div className="border-l-[1px] !mx-4 min-h-[24px] border-gray-300">
          </div>

          {/* User Dropdown Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center space-x-2 p-1 h-auto">
                {userData?.profile_image ? (
                  <img
                    className="w-8 h-8 rounded-full"
                    src={`${apiBaseUrl}/files/${userData.profile_image}`}
                    alt="Profile"
                  />
                ) : (
                  <User className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                )}
                <div className="text-left hidden sm:block">
                  <span className="font-medium capitalize text-sm">{userData?.username || "Guest"}</span>
                  <div className="text-[10px] leading-3 text-muted-foreground uppercase">
                    {userData?.role?.name || "Admin"}
                  </div>
                </div>
                {/* Replaced Menu icon with a simple chevron for visual accuracy */}
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500 dark:text-gray-400">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => navigate("/userProfile")}>
                <CircleUser className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleSecurity}>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

// --- Helper Icon Components (for brevity) ---

const SearchFileIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const SearchListIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 6h13" />
    <path d="M8 12h13" />
    <path d="M8 18h13" />
    <path d="M3 6h0.01" />
    <path d="M3 12h0.01" />
    <path d="M3 18h0.01" />
  </svg>
);

const SearchSubTaskIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 11v6l2-2m-2 2 2-2" />
    <path d="M22 10V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" />
    <path d="M12 10.5V20M17 10.5V20M12 15h5" />
  </svg>
);

const SearchMilestoneIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 3h12l4 6-10 13L2 9z" />
    <path d="M11 3 8 9l4 13 4-13-3-6" />
    <path d="M2 9h20" />
  </svg>
);

export default Header;
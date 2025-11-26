import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { getProjects, DeleteProjects, updateProjectStatus, getProjectsByStatus } from "@/redux/slices/projectSlice";
import { useAppSelector } from "@/redux/hooks";
import Header from "@/components/Header";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { ProjectTableHeader } from "@/components/projects/ProjectTableHeader";
import { ProjectTableRow } from "@/components/projects/ProjectTableRow";
import { toast } from "sonner";
import { Project } from "@/types/project";
import { DragDropContext, Droppable } from "@hello-pangea/dnd";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

const ProjectsByStatus = () => {
  const { status } = useParams<{ status: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const projectList = useAppSelector((state) => state.project?.projectsByStatus);
  const permissions = useAppSelector((state) => state.permission?.permissions);
  const loading = useAppSelector((state) => state.project?.loading); // Get loading state from Redux

  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [confirmProjectName, setConfirmProjectName] = useState("");
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

  const getProjectsData = async () => {
    try {
        const formatted = status
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
      await dispatch(getProjectsByStatus(formatted)).unwrap();
    } catch (error) {
      console.error("Failed to fetch projects:", error);
      toast.error("Failed to load projects.");
    }
  };

  useEffect(() => {
    getProjectsData();
  }, [dispatch, status]);

  useEffect(() => {
    if (projectList && status) {
        // Normalize the status string to match the keys in projectList
        const normalizedStatus = status.replace(/-/g, ""); 
        
        // Access the array of projects for the specific status
        const projectsForStatus = (projectList as any)[normalizedStatus] || [];

        // Filter for active projects and map to Project type
        const activeProjects = projectsForStatus
            .filter((projectItem: { project: Project }) => projectItem.project?.isActive)
            .map((projectItem: { project: Project }) => projectItem.project);
        
        setFilteredProjects(activeProjects);
    } else {
        setFilteredProjects([]); // Clear projects if status or projectList is not available
    }
  }, [projectList, status]);

  const getStatusColor = (projectStatus: string) => {
    switch (projectStatus) {
      case "OnHold":
      case "On Hold":
        return "bg-red-100 dark:bg-red-900/20";
      case "InProgress":
      case "In Progress":
        return "bg-orange-100 dark:bg-orange-900/20";
      case "Completed":
        return "bg-green-100 dark:bg-green-900/20";
      case "Draft":
        return "bg-blue-100 dark:bg-blue-900/20";
      case "Trash":
        return "bg-gray-100 dark:bg-gray-900/10";
      default:
        return "";
    }
  };

  const handleProjectClick = (projectId: string) => {
    if (permissions["Project Management"]?.find((permission) => permission?.Permissions?.name === "can view project details")?.permission) {
      navigate(`/projects/${projectId}`);
    } else {
      toast.error("You do not have permission to view this project.");
    }
  };

  const handleViewTasks = (projectId: string) => {
    navigate(`/projects/view/${projectId}`);
  };

  const handleDeleteProject = (projectId: string) => {
    const project = filteredProjects.find(p => p.ID.toString() === projectId);
    if (project) {
      setProjectToDelete(project);
      setShowDeleteDialog(true);
    }
  };

  const confirmDelete = async () => {
    if (projectToDelete && confirmProjectName === projectToDelete.name) {
      try {
        await dispatch(DeleteProjects(projectToDelete.ID.toString())).unwrap();
        toast.success("Project deleted successfully");
        setShowDeleteDialog(false);
        setConfirmProjectName("");
        setProjectToDelete(null);
        getProjectsData(); // Refresh the list
      } catch (error) {
        console.error("Failed to delete project:", error);
        toast.error("Failed to delete project.", { description: (error as any)?.error || "An unexpected error occurred." });
      }
    } else {
      toast.error("Project name doesn't match.");
    }
  };

  const onDragEnd = async (result: any) => {
    try {
      if (!permissions["Project Management"]?.find((permission) => permission?.Permissions.name === "can edit project status")?.permission) {
        toast.error("Status update failed", {
          description: "You do not have permission to change project status"
        });
        return;
      }
      const { source, destination, draggableId } = result;

      if (!destination) return;

      // Only allow reordering within the same status or moving to a different status
      if (source.droppableId === destination.droppableId) {
        // Reorder within the same list (if needed, though this component only shows one status)
        const items = Array.from(filteredProjects);
        const [reorderedItem] = items.splice(source.index, 1);
        items.splice(destination.index, 0, reorderedItem);
        setFilteredProjects(items); // Optimistic update
      } else {
        // Moving to a different status (which isn't directly supported by this single-status view,
        // but included for completeness if you decide to extend drag-and-drop here)
        await dispatch(updateProjectStatus({ projectId: draggableId, status: destination.droppableId })).unwrap();
        toast.success("Project status updated successfully");
        getProjectsData(); // Refresh data to reflect status change
      }
    } catch (error: any) {
      console.error("Drag and drop failed:", error);
      toast.error("Status changing failed", {
        description: error?.error || "An unexpected error occurred."
      });
      getProjectsData(); // Revert to original state if API call fails
    }
  };

  // Function to capitalize the first letter of each word and handle "on-hold" to "On Hold"
  const formatStatusDisplayName = (paramStatus: string | undefined) => {
    if (!paramStatus) return "Projects";
    const formatted = paramStatus
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    return formatted.replace(/Onhold/g, "On Hold").replace(/Inprogress/g, "In Progress");
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex w-full flex-col">
          <Header />
          <div className="flex-1 md:p-8 p-4">
            <div className="flex-1 p-8 md:relative">
              <div className="flex flex-col md:flex-row justify-between items-center mb-6">
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-background inline bg-clip-text text-transparent">
                    {formatStatusDisplayName(status)} Projects
                  </h1>
                  <p className="text-muted-foreground">
                    Viewing projects with status: {formatStatusDisplayName(status)}
                  </p>
                </div>
                {permissions["Project Management"]?.find((permission) => permission?.Permissions?.name === "can create project")?.permission && (
                  <Button
                    onClick={() => navigate("/projects/create")}
                    className="highlight-button"
                  >
                    Create Project
                  </Button>
                )}
              </div>

              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="ml-2 text-muted-foreground">Loading projects...</p>
                </div>
              ) : (
                <DragDropContext onDragEnd={onDragEnd}>
                  <div className="rounded-md z-[100] border">
                    <Table>
                      <ProjectTableHeader />
                    </Table>
                    <Droppable droppableId={status || "all-projects"}>
                      {(provided) => (
                        <TableBody className="w-full" ref={provided.innerRef} {...provided.droppableProps}>
                          {projectList.length > 0 ? (
                            projectList.map((project, index) => (
                              <ProjectTableRow
                              
                                key={project.ID}
                                project={project}
                                onProjectClick={handleProjectClick}
                                onViewTasks={handleViewTasks}
                                onDeleteProject={handleDeleteProject}
                                provided={{
                                  innerRef: (el: HTMLElement | null) => {
                                    // This provided.innerRef is for the Droppable container.
                                    // For Draggable items, the ref is handled within ProjectTableRow.
                                  },
                                  draggableProps: {}, // Not directly used by the TableRow itself for dnd container
                                  dragHandleProps: {}, // Not directly used by the TableRow itself for dnd container
                                }}
                                getStatusColor={getStatusColor}
                              />
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                                No projects found with status "{formatStatusDisplayName(status)}".
                              </TableCell>
                            </TableRow>
                          )}
                          {provided.placeholder}
                        </TableBody>
                      )}
                    </Droppable>
                  </div>
                </DragDropContext>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Are you sure you want to delete this project?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. Please type "
              <strong>{projectToDelete?.name}</strong>" to confirm.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <Input
              placeholder="Enter project name"
              value={confirmProjectName}
              onChange={(e) => setConfirmProjectName(e.target.value)}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setShowDeleteDialog(false);
                setConfirmProjectName("");
                setProjectToDelete(null);
              }}
            >
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={confirmProjectName !== projectToDelete?.name || loading}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <span>Deleting</span>
                  <span className="animate-spin">
                    <Loader2 />
                  </span>
                </div>
              ) : (
                <span>Delete Project</span>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SidebarProvider>
  );
};

export default ProjectsByStatus;
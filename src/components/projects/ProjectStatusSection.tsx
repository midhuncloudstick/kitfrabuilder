// ProjectStatusSection.tsx
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table"; // Import TableCell, TableRow
import { Droppable } from "@hello-pangea/dnd";
import { ProjectTableRow } from "./ProjectTableRow";
import { Project } from "@/types/project";
// import { log } from "console"; // 'log' is not used and can be removed

interface ProjectStatusSectionProps {
  status: string;
  projects: Project[];
  onProjectClick: (id: string) => void;
  onViewTasks: (id: string) => void;
  onDeleteProject: (id: string) => void;
  permenentDelete: (id: string) => void; 
  getStatusColor: (status: string) => string;
}

export const ProjectStatusSection = ({
  status,
  projects,
  onProjectClick,
  onViewTasks,
  onDeleteProject,
  permenentDelete,
  getStatusColor
}: ProjectStatusSectionProps) => {
  return (
    <AccordionItem value={status} key={status}>
      <AccordionTrigger className="px-4 py-3 sm:py-2">
        <div className="flex items-center">
          <span className="text-sm sm:text-lg font-semibold">{status}</span>
          <span className="ml-2 text-xs sm:text-sm text-muted-foreground">
            ({projects?.length} projects)
          </span>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <Droppable droppableId={status}>
          {(provided) => (
            <div ref={provided?.innerRef} {...provided?.droppableProps} className="flex flex-col gap-4 sm:block"> {/* Added flex-col gap-4 for mobile cards, sm:block for table layout */}
              {/* On mobile, we will render ProjectTableRow as cards. On larger screens, as table rows. */}
              {projects?.length > 0 ? (
                projects?.map((project, index) => (
                  <ProjectTableRow
                    key={project?.ID}
                    project={project}
                    onProjectClick={onProjectClick}
                    onViewTasks={onViewTasks}
                    onDeleteProject={onDeleteProject}
                    permenentDelete={permenentDelete}
                    provided={provided} // The provided object might need adjustment if you're transforming to cards
                    getStatusColor={getStatusColor}
                  />
                ))
              ) : (
                <div className="h-24 flex items-center justify-center text-center text-muted-foreground text-sm"> {/* Changed to a div for consistent mobile styling */}
                  No projects in this status
                </div>
              )}
            </div>
          )}
        </Droppable>
      </AccordionContent>
    </AccordionItem>
  );
};
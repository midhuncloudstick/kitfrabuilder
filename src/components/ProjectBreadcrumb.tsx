
import { ChevronRight } from "lucide-react";
import { useLocation, useParams } from "react-router-dom";
import { Link } from "react-router-dom";

export const ProjectBreadcrumb = () => {
  const location = useLocation();
  const { id } = useParams();
  const path = location.pathname;

  const getProjectName = (id: string) => {
    // This would typically come from your project data
    const projectNames: { [key: string]: string } = {
      "1": "KSITIL Office Complex",
      "2": "IT Park Phase II",
      "3": "Smart City Project"
    };
    return projectNames[id] || "Project";
  };

  const getBreadcrumbs = () => {
    if (path === '/projects/create') {
      return [
        { label: 'Projects', link: '/projects' },
        { label: 'Project Creation', active: true }
      ];
    } else if (path === '/projects/create/milestone') {
      return [
        { label: 'Projects', link: '/projects' },
        { label: 'Project Creation', link: '/projects/create' },
        { label: 'Milestone Creation', active: true }
      ];
    } else if (path === '/projects/create/task') {
      return [
        { label: 'Projects', link: '/projects' },
        { label: 'Project Creation', link: '/projects/create' },
        { label: 'Milestone Creation', link: '/projects/create/milestone' },
        { label: 'Task Creation', active: true }
      ];
    } else if (path.includes('/projects/view')) {
      return [
        { label: 'Projects', link: '/projects' },
        { label: getProjectName(id || ''), link: `/projects/${id}` },
        { label: 'Tasks', active: true }
      ];
    } else if (path.match(/^\/projects\/\d+$/)) {
      return [
        { label: 'Projects', link: '/projects' },
        { label: getProjectName(id || ''), active: true }
      ];
    }
    return [];
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <div className="flex items-center space-x-2 mb-4 text-sm">
      {breadcrumbs.map((crumb, index) => (
        <div key={crumb.label} className="flex items-center">
          {index > 0 && <ChevronRight className="h-4 w-4 mx-2 text-gray-500" />}
          {crumb.active ? (
            <span className="text-primary font-medium">{crumb.label}</span>
          ) : (
            <Link to={crumb.link!} className="text-gray-600 hover:text-primary">
              {crumb.label}
            </Link>
          )}
        </div>
      ))}
    </div>
  );
};

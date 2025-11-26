import React from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import Header from "@/components/Header";
import ProjectMap from "@/components/ProjectMap";
import { useState } from "react";
import AdminLayout from '@/layout/pages/AdminMainLayout';

const ProjectsMap = () => {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <AdminLayout>
          <div className="flex-1 !p-8 h-[100vh] overflow-y-auto">
            <div className="mb-8">
                         <h1 className="text-3xl font-extrabold bg-gradient-background inline bg-clip-text text-transparent">

                Projects Map View
              </h1>
            <p className="text-sm text-muted-foreground mt-1">
                Geographic visualization of all projects across Kerala
              </p>
            </div>
            <div className=" ">
              <ProjectMap />
            </div>
          </div>
       </AdminLayout>
  );
};

export default ProjectsMap;

import { Department } from "@/types/department";
import { Role } from "@/types/role";

export const departmentsData:Department[] = [
    {
        id: 1,
        name: "Engineering",
        profilePicture: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158",
        status: false,
        description: "Handles product development, software engineering, and technical infrastructure."

      },
      
      {
        id: 2,
        name: "Design",
        description:"Handles a project design and development",
        status:true,
        profilePicture:"https://images.unsplash.com/photo-1581091226825-a6a2a5aee158",
      } , 
      
      
   

  
    ]

export const roleData:Role[] = [
    {
        id: 1,
        name: "Project Manager",
        description: "Responsible for overseeing project planning and execution",
        status:true,
        reports_to:null,
        sub_roles:null,
      },
      {
        id: 2,
        name: "Developer",
        description: "Responsible for software development and implementation",
        status:true,
        reports_to:null,
        sub_roles:null,
      }
]
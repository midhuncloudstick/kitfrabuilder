
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LayoutGrid, Briefcase, Headphones, Calculator, Users } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppsSidebar } from "@/components/AppsSidebar";
import { Input } from "@/components/ui/input";

const apps = [
  {
    name: "Project Management System",
    description: "Streamline your project workflows and team collaboration",
    icon: Briefcase,
    thumbnail: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&w=300&h=300",
    installPath: "/projects",
    learnMorePath: "/projects",
  },
  {
    name: "Support",
    description: "Customer support and ticket management system",
    icon: Headphones,
    thumbnail: "https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?auto=format&fit=crop&w=300&h=300",
    installPath: "/support",
    learnMorePath: "/support",
  },
  {
    name: "Accounting",
    description: "Manage your financial transactions and reports",
    icon: Calculator,
    thumbnail: "https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=300&h=300",
    installPath: "/accounting",
    learnMorePath: "/accounting",
  },
  {
    name: "CRM",
    description: "Customer relationship management platform",
    icon: Users,
    thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=300&h=300",
    installPath: "/crm",
    learnMorePath: "/crm",
  },
];

const Home = () => {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-[#FBFDFF]">
        <AppsSidebar />
        <div className="flex-1">
          <div className="container mx-auto px-6 py-8">
            {/* Header Section */}
            <div className="mb-8 text-center">
              <div className="flex justify-center items-center gap-4 mb-2">
                <SidebarTrigger />
                <h1 className="text-3xl font-bold text-[#042F6B]">
                  Welcome to ERP Fusion
                </h1>
              </div>
              <p className="text-lg text-muted-foreground">
                Your all-in-one enterprise resource planning solution
              </p>
            </div>

            {/* Search Bar */}
            <div className="relative mb-8">
              <Input 
                type="search" 
                placeholder="Search applications..." 
                className="w-full max-w-md mx-auto bg-white shadow-sm border-gray-200"
              />
            </div>

            {/* Applications Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {apps.map((app) => (
                <Card key={app.name} className="flex flex-col hover:shadow-lg transition-shadow duration-200">
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-3">
                      <img 
                        src={app.thumbnail} 
                        alt={app.name}
                        className="w-12 h-12 rounded-lg object-cover shadow-sm"
                      />
                      <div>
                        <CardTitle className="text-lg font-medium">{app.name}</CardTitle>
                        <CardDescription className="mt-1 text-sm">{app.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardFooter className="flex justify-between pt-0">
                    <Button 
                      variant="default" 
                      size="sm"
                      className="highlight-button"
                    >
                      Install
                    </Button>
                    <Button 
                      variant="secondary" 
                      size="sm"
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors duration-200"
                    >
                      Learn More
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Home;

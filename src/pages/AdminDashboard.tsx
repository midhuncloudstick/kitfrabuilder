import { useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import KeralaMap from "@/components/KeralaMap";
import { useDispatch } from "react-redux";
import { useAppSelector } from "@/redux/hooks";
import { toast } from "sonner";
import { GetDashboradView } from "@/redux/slices/dashBoardSlice";
import { AppDispatch } from "@/redux/store";
import AdminLayout from "@/layout/pages/AdminMainLayout";

// --- IMPORT ICONIFY ---
import { Icon } from "@iconify/react";

// --- Minimal Metric Card Component with Glassmorphism Overlay Style ---
const SimpleMetricCard = ({ title, value, icon, description, className = "" }) => (
  <Card className={`p-6 border-l-4 border-primary/60 transition-all duration-200 hover:shadow-xl backdrop-blur-md bg-white/90 dark:bg-gray-900/90 shadow-lg ${className}`}>
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <h3 className="text-base font-medium text-muted-foreground">{title}</h3>
        <p className="text-4xl font-extrabold mt-2 text-primary">
          {value}
        </p>
        <p className="text-sm text-muted-foreground mt-2">{description}</p>
      </div>

      {/* Iconify Icon */}
      <div className="p-4 rounded-md bg-primary/10 text-primary ml-4">
        <Icon icon={icon} width="32" height="32" />
      </div>
    </div>
  </Card>
);
// ----------------------------------------

const AdminDashboard = () => {
  const user = useAppSelector((state) => state.auth.user);
  const permissions = useAppSelector((state) => state.permission?.permissions);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const dashboradData = useAppSelector((state) => state.dashboard?.dashboardView);

  const getDashboardData = async () => {
    try {
      await dispatch(GetDashboradView()).unwrap();
    } catch (error) {
      console.error("Dashboard Data Fetch Error:", error);
      toast.error("Failed to load dashboard data");
    }
  };

  useEffect(() => {
    getDashboardData();
  }, []);

  useEffect(() => {
    if (user?.role?.access_control === "Zonal_level") {
      navigate('/regional-head');
    }
  }, [user, navigate]);

  return (
    <AdminLayout>
      {/* Full height container from AppSubHeader to bottom */}
      <div className="fixed inset-x-0 top-[112px] bottom-0 overflow-hidden" style={{ 
        background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)"
      }}>
        {/* Map fills right side - increased height */}
        <div className="absolute right-0 top-0 bottom-0" style={{ width: "65%" }}>
          <div className="h-full w-full">
            <KeralaMap />
          </div>
        </div>

        {/* Cards positioned around the map */}
        {/* Left Side Cards - Vertical Stack */}
        <div className="absolute top-6 left-6 z-50 space-y-5 w-80">
          <SimpleMetricCard
            title="Active Projects"
            value={dashboradData?.TotalActiveProjects || "0"}
            icon="fontisto:checkbox-active"
            description="Projects currently live"
            className="w-full"
          />
          <Card className="p-6 shadow-xl backdrop-blur-md bg-white/90 dark:bg-gray-900/90">
            <h2 className="text-base font-semibold mb-4 text-primary flex items-center">
              <Icon icon="mdi:list-status" className="h-5 w-5 mr-2 text-green-600" />
              My Tasks & Alerts
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center">
                <span>Pending Approvals:</span>
                <span className="font-bold text-amber-500">2</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Overdue Tasks:</span>
                <span className="font-bold text-red-500">1</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Upcoming Deadlines:</span>
                <span className="font-bold text-primary">5</span>
              </div>
            </div>
          </Card>
          <Card className="p-6 shadow-xl backdrop-blur-md bg-white/90 dark:bg-gray-900/90">
            <h2 className="text-base font-semibold mb-4 text-primary flex items-center">
              <Icon icon="mdi:trending-up" className="h-5 w-5 mr-2 text-blue-600" />
              Performance Snapshot
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center">
                <span>Avg Project Completion:</span>
                <span className="font-bold">95 Days</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Average Budget Usage:</span>
                <span className="font-bold">78%</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Top Right Cards - Vertical Stack */}
        <div className="absolute top-6 right-[68%] z-50 space-y-5 w-80">
          <SimpleMetricCard
            title="Team Members"
            value={dashboradData?.TotalTeamMembers || "0"}
            icon="oui:users"
            description="Total workforce deployed"
            className="w-full"
          />
          <SimpleMetricCard
            title="On Schedule Rate"
            value={dashboradData?.OnSchedule || "0%"}
            icon="ri:hourglass-line"
            description="Projects hitting deadlines"
            className="w-full"
          />
        </div>

        {/* Map Title and Button - Top Left of Map */}
        <div className="absolute top-6 left-[35%] z-50 flex items-center gap-4 pointer-events-none">
          <h2 className="text-lg font-semibold text-primary flex items-center backdrop-blur-md bg-white/95 dark:bg-gray-900/95 px-4 py-2 rounded-lg shadow-lg pointer-events-auto">
            <Icon icon="material-symbols:map-outline" className="h-5 w-5 mr-2 text-primary" />
            Project Locations - Kerala
          </h2>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate('/projects-map')}
            className="backdrop-blur-md bg-white/95 dark:bg-gray-900/95 shadow-lg pointer-events-auto"
          >
            Full Map View <Icon icon="mdi:arrow-right" className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;

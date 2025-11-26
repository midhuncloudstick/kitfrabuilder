import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate
} from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import Projects from "./pages/projects/Projects";
import ProjectDetails from "./pages/projects/ProjectDetails";
import ContractorProjectDetails from "./pages/projects/ContractorProjectDetails";
import ProjectTasksView from "./pages/projects/ProjectTasksView";
import ProjectCreation from "./pages/projects/ProjectCreation";
import TaskCreation from "./pages/projects/TaskCreation";
import TaskDetails from "./pages/projects/TaskDetails";
import Milestones from "./pages/projects/Milestones";
import Home from "./pages/Home";
import ContractorHome from "./pages/ContractorHome";
import RegionalHeadHome from "./pages/RegionalHeadHome";
import AdminDashboard from "./pages/AdminDashboard";
// import Login from "./pages/Login";
// import AdminLogin from "./pages/login/AdminLogin";
// import RegionalHeadLogin from "./pages/login/RegionalHeadLogin";
// import ContractorLogin from "./pages/login/ContractorLogin";
// import StaffLogin from "./pages/login/StaffLogin";
// import ForgotPassword from "./pages/login/ForgotPassword";
import NotFound from "./pages/NotFound";
import Settings from "./pages/Settings";
import Regions from "./pages/Regions";
import Reports from "./pages/Reports";
import Departments from "./pages/Departments";
import Users from "./pages/Users";
import RoleSettings from "./pages/RoleSettings";
import ProjectsMap from "./pages/ProjectsMap";
import Approvals from "./pages/Approvals";
import ContractorProjects from "./pages/projects/ContractorProjects";
import RegionalHeadProjects from "./pages/projects/RegionalHeadProjects";
import RegionalDashboard from "./pages/projects/RegionalDashboard";
import CopyRegions from "./pages/CopyRegions";
import SupportPage from "./pages/projects/SupportPage";
import CreateDatabase from "./pages/CreateDatabase";
import TicketDetail from "./pages/TicketDetail";
import ReportIssue from "./pages/ReportIssue";
import IssuePage from "./pages/IssuePage";
import { Toaster } from "sonner";
import SubTaskDetails from "./pages/projects/SubTaskDetials";
import { Provider, useDispatch, useSelector } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor, AppDispatch } from "./redux/store";
import ProfilePage from "./components/ProfilePage";
import Profile from "./pages/Profile";
import OpenTickets from "./pages/OpenTickets";
import OnHoldTickets from "./pages/OnHoldTickets";
import InProgressTickets from "./pages/InProgressTickets";
import ClosedTickets from "./pages/ClosedTickets";
import OtpVerification from "./pages/OtpVerification";
import ResetPassword from "./pages/ResetPassword";
import { RootState } from "@/redux/store";
import { useEffect, useState } from "react";
import ForgotPassword from "./pages/login/ForgotPassword";
import LoginPage from "./pages/LoginPage";
import Auth from "./components/Auth";
import OtpVerify from "./pages/OtpVerify";
import { useAppSelector } from "./redux/hooks";
import { getUserDetialById } from "./redux/slices/authSlice";
import axios from "axios";
import { GetDashboradView } from "./redux/slices/dashBoardSlice";
import { Button } from "./components/ui/button";
import ProjectsByStatus from "./pages/projects/ProjectsByStatus";
import ProjectsDistrict from "./pages/projects/ProjectsByDistrict";
import MilestoneRequests from "./pages/MilestoneRequests";
import MilestoneRequestsAdmin from "./pages/projects/MilestoneRequestAdmin";
// import ForgottenPassword from "./pages/ForgottenPassword";

// const AxiosInterceptor = () => {
//   const navigate = useNavigate();

//   useEffect(() => {
//     const resInterceptor = axios.interceptors.response.use(
//       response => response,
//       error => {
//         if (error.response?.status === 401) {
//           localStorage.clear()
//           navigate('/');
//         }
//         return Promise.reject(error);
//       }
//     );

//     return () => {
//       axios.interceptors.response.eject(resInterceptor);
//     };
//   }, [navigate]);

//   return null;
// };



function AppContent() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate()
  const theme = useSelector((state: RootState) => state.theme.color);
  const user = useAppSelector((state) => state?.auth.user);

  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);  

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);
  const getUserById = async () => {
    await dispatch(getUserDetialById()).unwrap();
  };
  const getDashboardData = async () => {
    try {
      await dispatch(GetDashboradView()).unwrap();
    } catch (error) {
      //console.log("error",error);
      
        if (error?.response?.status === 401) {
          localStorage.clear()
      navigate('/');
    }
    }
  };
  useEffect(() => {
    if (user) {
      getUserById();
      getDashboardData();
    }
  }, []);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);
  return (
    <div className={theme}>
      <div className="min-h-screen text-4xl  bg-background text-foreground transition-colors duration-300">
        <Toaster 
        position="top-right"
        richColors // Often used for better color differentiation
        toastOptions={{
          error: { // Styles specifically for toast.error
            style: { 
              background: 'red', 
              color: 'white',
              border: '1px solid darkred',
            },
            class: 'my-error-toast-class', // Add a CSS class specifically for error toasts
            descriptionClass: 'my-error-description-class',
            icon: '🚨', // Custom icon for error toasts (optional)
          },
          // You can also define styles for other types like success, info, warning
          success: {
            // ...
          }
        }} 
      />
   <Dialog open={isOffline}>
      <DialogContent className="sm:max-w-[400px] text-center">
        <DialogHeader>
          <DialogTitle className="text-red-600 text-xl">Oops! No Network Connection</DialogTitle>
        </DialogHeader>
        <div className="py-4 text-gray-700 dark:text-gray-300">
          Please check your internet connection and try again.
        </div>
        <div className="flex justify-center">
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </DialogContent>
    </Dialog>

          <Routes>
            {/* <Route
                  path="/Regional-Dashboard"
                  element={<RegionalDashboard />}
                />
                <Route path="/login" element={<Login />} />
                <Route path="/login/admin" element={<AdminLogin />} />
                <Route
                  path="/login/regional-head"
                  element={<RegionalHeadLogin />}
                />
                <Route path="/login/contractor" element={<ContractorLogin />} />
                <Route path="/login/staff" element={<StaffLogin />} />
                <Route
                  path="/login/forgot-password"
                  element={<ForgotPassword />}
                /> */}

            {/* <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPassword />}/> */}
            {/* <Route path="/forgot-password" element={<ForgottenPassword />} /> */}

            {/* <Route path="/" element={<Auth auth={false}><LoginPage /></Auth>} />
            <Route path="/forgot-password" element={<Auth auth={false}><ForgotPassword /></Auth>} /> */}
            {/* <Route
              path="/login/otp-verification"
              element={<OtpVerification />}
            />
            <Route
              path="/login/reset-password"
              element={<ResetPassword />}
            /> */}

            <Route
              path="/"
              element={
                <Auth auth={false}>
                  <LoginPage />
                </Auth>
              }
            />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/otp-verification" element={<OtpVerification />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/login-verification" element={<OtpVerify />} />

            {/* <Route path="/" element={<Navigate to="/login" replace />} /> */}
            <Route
              path="/dashboard"
              element={
                <Auth auth={true}>
                  <AdminDashboard />
                </Auth>
              }
            />
            <Route
              path="/apps"
              element={
                <Auth auth={true}>
                  <Home />
                </Auth>
              }
            />
            <Route
              path="/contractor"
              element={
                <Auth auth={true}>
                  <ContractorHome />
                </Auth>
              }
            />
            <Route
              path="/regional-head"
              element={
                <Auth auth={true}>
                  <RegionalHeadHome />
                </Auth>
              }
            />
            <Route
              path="/projects"
              element={
                <Auth auth={true}>
                  <Projects />
                </Auth>
              }
            />
            <Route
              path="/contractor/projects"
              element={
                <Auth auth={true}>
                  <ContractorProjects />
                </Auth>
              }
            />
            <Route
              path="/regional-head/projects"
              element={
                <Auth auth={true}>
                  <RegionalHeadProjects />
                </Auth>
              }
            />
            <Route
              path="/projects/:id"
              element={
                <Auth auth={true}>
                  <ProjectDetails />
                </Auth>
              }
            />
            <Route
              path="/contractor/projects/:id"
              element={
                <Auth auth={true}>
                  <ContractorProjectDetails />
                </Auth>
              }
            />
            <Route
              path="/regional-head/projects/:id"
              element={
                <Auth auth={true}>
                  <ProjectDetails />
                </Auth>
              }
            />
            <Route
              path="/projects/view/:id"
              element={
                <Auth auth={true}>
                  <ProjectTasksView />
                </Auth>
              }
            />
            <Route
              path="/projects/create"
              element={
                <Auth auth={true}>
                  <ProjectCreation />
                </Auth>
              }
            />
            <Route
              path="/projects/create/milestone"
              element={
                <Auth auth={true}>
                  <Milestones />
                </Auth>
              }
            />
            <Route
              path="/projects/create/task"
              element={
                <Auth auth={true}>
                  <TaskCreation />
                </Auth>
              }
            />
            <Route
              path="/projects/:id/milestone/:milestoneId/tasks/:taskId"
              element={
                <Auth auth={true}>
                  <TaskDetails />
                </Auth>
              }
            />
            <Route
              path="/projects/:id/milestone/:milestoneId/tasks/:taskId/subtasks/:subtaskId"
              element={
                <Auth auth={true}>
                  <SubTaskDetails />
                </Auth>
              }
            />
            <Route
              path="/projects-map"
              element={
                <Auth auth={true}>
                  <ProjectsMap />
                </Auth>
              }
            />
            <Route
              path="/reports/*"
              element={
                <Auth auth={true}>
                  <Reports />
                </Auth>
              }
            />
            <Route
              path="/settings"
              element={
                <Auth auth={true}>
                  <Settings />
                </Auth>
              }
            />
            <Route
              path="/regions"
              element={
                <Auth auth={true}>
                  <Regions />
                </Auth>
              }
            />
            <Route
              path="/issues"
              element={
                <Auth auth={true}>
                  <IssuePage />
                </Auth>
              }
            />
            <Route
              path="/project/:id/report-issue"
              element={
                <Auth auth={true}>
                  <ReportIssue />
                </Auth>
              }
            />
            <Route path="/projects/status/:status" element={<Auth auth={true}><ProjectsByStatus /></Auth>} />
            <Route path="/projects/district/:district" element={<Auth auth={true}><ProjectsDistrict /></Auth>} />
<Route path="/milestone-requests" element={<MilestoneRequests />} />
<Route path="/milestone-requests-admin" element={<MilestoneRequestsAdmin />} />

            <Route
              path="/project/:projectId/issues/:id"
              element={
                <Auth auth={true}>
                  <TicketDetail />
                </Auth>
              }
            />
            <Route
              path="/profile"
              element={
                <Auth auth={true}>
                  <ProfilePage />
                </Auth>
              }
            />
            <Route
              path="/userProfile"
              element={
                <Auth auth={true}>
                  <Profile />
                </Auth>
              }
            />
            <Route
              path="/issues/open"
              element={
                <Auth auth={true}>
                  <OpenTickets />
                </Auth>
              }
            />
            <Route
              path="/issues/on-hold"
              element={
                <Auth auth={true}>
                  <OnHoldTickets />
                </Auth>
              }
            />
            <Route
              path="/issues/in-progress"
              element={
                <Auth auth={true}>
                  <InProgressTickets />
                </Auth>
              }
            />
            <Route
              path="/issues/resolved"
              element={
                <Auth auth={true}>
                  <ClosedTickets />
                </Auth>
              }
            />
            {/* <Route path="/support" element={<SupportPage />} /> */}
            <Route
              path="/create-database"
              element={
                <Auth auth={true}>
                  <CreateDatabase />
                </Auth>
              }
            />
            <Route
              path="/departments"
              element={
                <Auth auth={true}>
                  <Departments />
                </Auth>
              }
            />
            <Route
              path="/departments/roles/:roleId/settings"
              element={
                <Auth auth={true}>
                  <RoleSettings />
                </Auth>
              }
            />
            <Route
              path="/users"
              element={
                <Auth auth={true}>
                  <Users />
                </Auth>
              }
            />
            <Route
              path="/approvals"
              element={
                <Auth auth={true}>
                  <Approvals />
                </Auth>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
      </div>
    </div>
  );
}

function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <AppContent />
      </PersistGate>
    </Provider>
  );
}

export default App;

import { Card } from "@/components/ui/card";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import Header from "@/components/Header";
import { useEffect, useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Label,
} from "recharts";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import {
  getDistrictwiseProject,
  getDistrictwiseStatus,
  getProjectOverdue,
  getStatusDistribution,
} from "@/redux/slices/reportSlice";
import { useAppSelector } from "@/redux/hooks";
import { useNavigate } from "react-router-dom";
// Assuming you have simple Tabs and Badge components (if not, use basic divs/buttons)
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"; // Placeholder for Tabs component
import { Badge } from "@/components/ui/badge"; // Placeholder for Badge component
import {
  TrendingUp,
  ListChecks,
  AlertTriangle,
  ClipboardList,
} from "lucide-react"; // Icons for metrics
import AdminLayout from "@/layout/pages/AdminMainLayout";

// --- START: UTILITY COMPONENTS & TYPES (Updated styles and components) ---

type DistrictProject = {
  district: string;
  projects: number;
};

type StatusDataItem = {
  name: string;
  value: number;
  color: string;
};

type OverdueProject = {
  contractor: string;
  projectName: string;
  dueDate: string;
  daysDelayed: number;
  totalDays: number;
  month: string;
};

type ProjectAnalysisItem = {
  name: string;
  NotStarted: number;
  InProgress: number;
  Completed: number;
  OnHold: number;
  Overdue: number;
};

// Custom Skeleton (Minimalist Update)
const LoadingSkeleton = ({
  height = "400px",
  width = "100%",
}: {
  height?: string;
  width?: string;
}) => (
  <div
    className="animate-pulse bg-gray-50 dark:bg-gray-800 rounded-lg flex items-center justify-center transition-colors border border-dashed border-gray-200 dark:border-gray-700"
    style={{ height, width }}
  >
    <div className="text-gray-400 dark:text-gray-600 text-sm font-medium">
      Loading Data...
    </div>
  </div>
);

// Custom X-Axis Tick (Improved for tighter mobile layout)
const CustomizedXAxisTick = (props: any) => {
  const { x, y, payload, isMobile = false } = props;
  const maxWidth = isMobile ? 65 : 100; // Tighter on mobile
  const maxLines = 2;

  const wrapText = (text: string, maxLen: number) => {
    const words = text.split(" ");
    let lines = [];
    let currentLine = "";
    for (const word of words) {
      if ((currentLine + " " + word).trim().length <= maxLen) {
        currentLine += (currentLine === "" ? "" : " ") + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    lines.push(currentLine);
    return lines.slice(0, maxLines);
  };

  const lines = wrapText(payload.value, isMobile ? 8 : 15); // Shorter line length on mobile

  return (
    <g transform={`translate(${x},${y})`}>
      <foreignObject
        x={-maxWidth / 2}
        y={5}
        width={maxWidth}
        height={isMobile ? 35 : 50}
        title={payload.value}
      >
        <div
          style={{
            wordWrap: "break-word",
            textAlign: "center",
            fontSize: isMobile ? "9px" : "10px", // Smaller font on mobile
            lineHeight: "1.1",
            overflow: 'hidden',
          }}
          className="text-center text-xs text-muted-foreground dark:text-gray-400"
        >
          {lines.map((line, index) => (
            <span key={index} style={{ display: 'block' }}>
              {line}
            </span>
          ))}
          {lines.length < wrapText(payload.value, isMobile ? 8 : 15).length && (
            <span style={{ display: 'block' }}>...</span>
          )}
        </div>
      </foreignObject>
    </g>
  );
};

// Custom Tooltip for Stacked Bar Chart
const CustomTooltip = ({ active, payload, label, isMobile = false }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className={`p-3 bg-card border border-border rounded-lg shadow-xl text-card-foreground backdrop-blur-sm ${isMobile ? 'text-xs' : 'text-sm'}`}>
        <p className="font-bold mb-1 text-primary">{`Project: ${label}`}</p>
        {payload.map((item: any, index: number) => (
          <p key={index} style={{ color: item.color }} className="text-xs">
            {`${item.name}: `}
            <span className="font-semibold">{item.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// Chart Colors (Using a vibrant, modern palette)
const STATUS_COLORS: Record<string, string> = {
    "Not Started": "#a78bfa", // Violet-400
    "InProgress": "#22c55e", // Green-500
    "Completed": "#3b82f6",  // Blue-500
    "OnHold": "#f97316",     // Orange-500
    "Draft": "#94a3b8",      // Slate-400
    "Overdue": "#ef4444",    // Red-500
    "NotStarted": "#a78bfa",
};

// Default districts for dropdowns (UNCHANGED)
const DISTRICTS = [
  "Thiruvananthapuram",
  "Kollam",
  "Pathanamthitta",
  "Alappuzha",
  "Kottayam",
  "Idukko",
  "Ernakulam",
  "Thrissur",
  "Palakkad",
  "Malappuram",
  "Kozhikode",
  "Wayanad",
  "Kannur",
  "Kasaragod",
];

// --- END: UTILITY COMPONENTS & TYPES ---

// --- NEW: Metric Card Component ---
interface MetricCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  color: string;
  isLoading: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  icon: Icon,
  color,
  isLoading,
}) => (
  <Card className="p-4 flex items-center justify-between border-b-2 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200 rounded-lg">
    {isLoading ? (
      <LoadingSkeleton height="60px" width="100%" />
    ) : (
      <>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-muted-foreground">
            {title}
          </span>
          <span className="text-3xl font-bold mt-1 text-foreground">
            {value.toLocaleString()}
          </span>
        </div>
        
      </>
    )}
  </Card>
);

const Reports = () => {
  // --- STATE & SELECTORS (UNCHANGED) ---
  const StatusDistributionData = useAppSelector(
    (state) => state.report.StatusDistribution
  );
  const DistrictwiseProjectData = useAppSelector(
    (state) => state.report.DistrictwiseProject
  );
  const DistrictwiseStatusData = useAppSelector(
    (state) => state.report.DistrictWiseStatus
  );
  const ListoverdueProjectsData = useAppSelector(
    (state) => state.report.ProjectOverdue
  );

  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(
    "Thrissur"
  );
  const [selectedDistrictOverdue, setSelectedDistrictOverdue] = useState<
    string | null
  >("Thrissur");

  const [statusData, setStatusData] = useState<StatusDataItem[]>([]);
  const [districtData, setDistrictData] = useState<DistrictProject[]>([]);
  const [overdueProjectsData, setOverdueProjectData] = useState<
    OverdueProject[]
  >([]);
  const [projectAnalysisData, setProjectAnalysisData] = useState<
    ProjectAnalysisItem[]
  >([]);

  const [loadingStatusDistribution, setLoadingStatusDistribution] =
    useState(true);
  const [loadingDistrictwiseProject, setLoadingDistrictwiseProject] =
    useState(true);
  const [loadingDistrictwiseStatus, setLoadingDistrictwiseStatus] =
    useState(true);
  const [loadingProjectOverdue, setLoadingProjectOverdue] = useState(true);
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const dispatch = useDispatch<AppDispatch>();
  const permissions = useAppSelector((state) => state.permission?.permissions);
  const showReport = permissions["Report View"]?.find(
    (permission) => permission?.Permissions.name === "can view reports"
  )?.permission;

  const darkMode = useAppSelector((state) => state.theme.darkMode);

  // --- EFFECTS & HANDLERS (Core logic UNCHANGED) ---
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    if (!showReport) {
      navigate("/");
    }
  }, [showReport]);

  const getReportData = async () => {
    setLoadingStatusDistribution(true);
    setLoadingDistrictwiseProject(true);
    try {
      await dispatch(getStatusDistribution()).unwrap();
      await dispatch(getDistrictwiseProject()).unwrap();
    } catch (error) {
      console.error("Failed to fetch initial report data:", error);
    } finally {
      setLoadingStatusDistribution(false);
      setLoadingDistrictwiseProject(false);
    }
  };

  useEffect(() => {
    getReportData();
  }, []);

  // Data transformation functions (Assumed to be defined outside, or copied from previous)
  // ... (convertProjectData and transformDistrictData functions remain the same) ...
  function convertProjectData(inputData: any): ProjectAnalysisItem[] {
    if (
      !inputData ||
      (Array.isArray(inputData) && inputData.length === 0) ||
      (inputData.message &&
        Array.isArray(inputData.message) &&
        inputData.message.length === 0)
    ) {
      return [];
    }
    const projectAnalysisData: ProjectAnalysisItem[] = [];
    const dataToProcess =
      inputData.message && Array.isArray(inputData.message)
        ? inputData.message
        : inputData;
    if (!Array.isArray(dataToProcess)) {
      console.error("convertProjectData received unexpected data format:", inputData);
      return [];
    }
    dataToProcess.forEach((projectObj: any) => {
      const projectName = Object.keys(projectObj)[0];
      const statusData = projectObj[projectName];
      const projectData: ProjectAnalysisItem = {
        name: projectName,
        NotStarted: 0,
        InProgress: 0,
        Completed: 0,
        OnHold: 0,
        Overdue: 0,
      };
      for (const [status, count] of Object.entries(statusData)) {
        if (status.includes("NotStarted")) {
          projectData.NotStarted = Number(count);
        } else if (status.includes("InProgress")) {
          projectData.InProgress = Number(count);
        } else if (status.includes("Completed")) {
          projectData.Completed = Number(count);
        } else if (status.includes("OnHold")) {
          projectData.OnHold = Number(count);
        } else if (status.includes("Overdue")) {
          projectData.Overdue = Number(count);
        }
      }
      projectAnalysisData.push(projectData);
    });
    return projectAnalysisData;
  }
  
  function transformDistrictData(
    data: Record<string, number> | any
  ): DistrictProject[] {
    if (
      !data ||
      (Object.keys(data).length === 0 && data.constructor === Object) ||
      (Array.isArray(data) && data.length === 0)
    ) {
      return [];
    }
    const dataToProcess =
      data.message && Array.isArray(data.message) ? data.message : data;
    if (Array.isArray(dataToProcess)) {
      if (dataToProcess.length === 0) return [];
      if (
        dataToProcess.every(
          (item: any) =>
            typeof item === "object" && "district" in item && "projects" in item
        )
      ) {
        return dataToProcess as DistrictProject[];
      }
    } else if (typeof dataToProcess === "object") {
      return Object.entries(dataToProcess).map(([district, projects]) => ({
        district,
        projects: Number(projects),
      }));
    }
    console.error("transformDistrictData received unexpected data format:", data);
    return [];
  }
  // ... (end of data transformation functions) ...

  useEffect(() => {
    if (StatusDistributionData && StatusDistributionData.status_counts) {
      setStatusData([
        {
          name: "Not Started",
          value: StatusDistributionData.status_counts.NotStarted || 0,
          color: STATUS_COLORS["Not Started"],
        },
        {
          name: "In Progress",
          value: StatusDistributionData.status_counts.InProgress || 0,
          color: STATUS_COLORS["InProgress"],
        },
        {
          name: "Completed",
          value: StatusDistributionData.status_counts.Completed || 0,
          color: STATUS_COLORS["Completed"],
        },
        {
          name: "On Hold",
          value: StatusDistributionData.status_counts.OnHold || 0,
          color: STATUS_COLORS["OnHold"],
        },
        {
          name: "Draft",
          value: StatusDistributionData.status_counts.Draft || 0,
          color: STATUS_COLORS["Draft"],
        },
        {
          name: "Overdue",
          value: StatusDistributionData.status_counts.Overdue || 0,
          color: STATUS_COLORS["Overdue"],
        },
      ]);
    } else {
      setStatusData([]);
    }
  }, [StatusDistributionData]);

  useEffect(() => {
    if (DistrictwiseProjectData) {
      const transformedData = transformDistrictData(DistrictwiseProjectData);
      setDistrictData(transformedData);
    } else {
      setDistrictData([]);
    }
  }, [DistrictwiseProjectData]);

  const getReportDistrictStatus = async (district: string) => {
    setLoadingDistrictwiseStatus(true);
    try {
      await dispatch(getDistrictwiseStatus(district)).unwrap();
    } catch (error) {
      console.error("Failed to fetch district-wise status data:", error);
    } finally {
      setLoadingDistrictwiseStatus(false);
    }
  };

  const getProjectOverdueData = async (district: string) => {
    setLoadingProjectOverdue(true);
    try {
      const result = await dispatch(getProjectOverdue(district)).unwrap();
      if (
        result &&
        result.message &&
        Array.isArray(result.message.overdueProjectsData) &&
        result.message.overdueProjectsData.length > 0
      ) {
        setOverdueProjectData(result.message.overdueProjectsData);
      } else {
        setOverdueProjectData([]);
      }
    } catch (error) {
      console.error("Failed to fetch overdue project data:", error);
    } finally {
      setLoadingProjectOverdue(false);
    }
  };

  const handleBarClick = (data: any) => {
    if (data && data.district) {
      navigate(`/projects/district/${data.district}`);
    }
  };

  useEffect(() => {
    if (selectedDistrict) {
      getReportDistrictStatus(selectedDistrict);
    }
  }, [selectedDistrict]);

  useEffect(() => {
    if (selectedDistrictOverdue) {
      getProjectOverdueData(selectedDistrictOverdue);
    }
  }, [selectedDistrictOverdue]);

  const handleSliceClick = (entry: StatusDataItem) => {
    let statusForUrl = entry.name;
    if (statusForUrl === "In Progress") {
      statusForUrl = "InProgress";
    } else if (statusForUrl === "On Hold") {
      statusForUrl = "OnHold";
    } else if (statusForUrl === "Not Started") {
      statusForUrl = "NotStarted";
    }
    navigate(`/projects/status/${statusForUrl}`);
  };

  useEffect(() => {
    if (DistrictwiseStatusData) {
      const projectAnalysis = convertProjectData(DistrictwiseStatusData);
      setProjectAnalysisData(projectAnalysis);
    } else {
      setProjectAnalysisData([]);
    }
  }, [DistrictwiseStatusData]);

  const statusDataForPie = useMemo(() => statusData.filter(item => item.value > 0), [statusData]);
  const isStatusDataEmpty = statusDataForPie.length === 0;

  // --- NEW: Metric Calculations ---
  const totalProjects = useMemo(() => {
    return districtData.reduce((sum, item) => sum + item.projects, 0);
  }, [districtData]);

  const totalCompleted = useMemo(() => {
    return statusData.find(s => s.name === 'Completed')?.value || 0;
  }, [statusData]);

  const totalInProgress = useMemo(() => {
    return statusData.find(s => s.name === 'In Progress')?.value || 0;
  }, [statusData]);

  const totalOverdue = useMemo(() => {
    return statusData.find(s => s.name === 'Overdue')?.value || 0;
  }, [statusData]);

  // --- END: EFFECTS & HANDLERS ---

  return (
 <AdminLayout>
          <main className="flex-1 md:p-8 mt-8 md:mt-0">
            <div className=" !py-2 ">
              {/* === Main Heading Section === */}
              <div className="mb-6 p-4 md:p-0">
           <h1 className="text-3xl font-extrabold bg-gradient-background inline bg-clip-text text-transparent">
                  Project Analysis Dashboard
                </h1>
            <p className="text-sm text-muted-foreground mt-1">
                  Summary and detailed view of project health across all districts.
                </p>
              </div>

              {/* === Metrics Cards Section === */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <MetricCard
                  title="Total Projects"
                  value={totalProjects}
                  icon={ClipboardList}
                  color="#10b981" // Emerald
                  isLoading={loadingDistrictwiseProject}
                />
                <MetricCard
                  title="Projects In Progress"
                  value={totalInProgress}
                  icon={TrendingUp}
                  color="#3b82f6" // Blue
                  isLoading={loadingStatusDistribution}
                />
                <MetricCard
                  title="Projects Completed"
                  value={totalCompleted}
                  icon={ListChecks}
                  color="#a78bfa" // Violet
                  isLoading={loadingStatusDistribution}
                />
                <MetricCard
                  title="Projects Overdue"
                  value={totalOverdue}
                  icon={AlertTriangle}
                  color="#ef4444" // Red
                  isLoading={loadingStatusDistribution}
                />
              </div>

              {/* === Main Dashboard Grid (Summary Charts) === */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                {/* 1. Project Status Distribution (Pie Chart) */}
                <Card
                  className="p-4 lg:col-span-1 border rounded-lg"
                  id="project-status-distribution"
                >
                  <h2 className="text-lg font-semibold mb-3 text-foreground">
                    Status Distribution
                  </h2>
                  <div className={`h-[300px] flex items-center justify-center ${isMobile ? 'scale-90' : ''}`}>
                    {loadingStatusDistribution ? (
                      <LoadingSkeleton height="300px" />
                    ) : isStatusDataEmpty ? (
                      <div className="text-center text-gray-500">
                        No status data available.
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={statusDataForPie}
                            cx="50%"
                            cy="50%"
                            labelLine={!isMobile}
                            label={({
                              name,
                              value,
                              cx,
                              cy,
                              midAngle,
                              outerRadius,
                            }) => {
                              const RADIAN = Math.PI / 180;
                              const radius = outerRadius + 15; // increased label distance
                              const x = cx + radius * Math.cos(-midAngle * RADIAN);
                              const y = cy + radius * Math.sin(-midAngle * RADIAN);

                              return (
                                <text
                                  x={x}
                                  y={y}
                                  fill={darkMode ? "#ffffff" : "#374151"}
                                  textAnchor={x > cx ? "start" : "end"}
                                  dominantBaseline="central"
                                  className={`font-medium ${isMobile ? 'text-[8px]' : 'text-xs'}`}
                                >
                                  {`${name} (${value})`}
                                </text>
                              );
                            }}
                            outerRadius={isMobile ? 80 : 100} // Smaller pie on mobile
                            innerRadius={isMobile ? 40 : 50}
                            paddingAngle={2}
                            dataKey="value"
                            startAngle={90}
                            endAngle={-270}
                          >
                            {statusDataForPie.map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={entry.color}
                                stroke={darkMode ? "#1f2937" : "#ffffff"}
                                strokeWidth={1}
                                cursor="pointer"
                                onClick={() => handleSliceClick(entry)}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value, name) => [
                              `${Number(value)} Projects`,
                              name,
                            ]}
                            contentStyle={{
                              backgroundColor: darkMode ? "#1f2937" : "#ffffff",
                              border: `1px solid ${darkMode ? "#4b5563" : "#e5e7eb"}`,
                              borderRadius: "6px",
                              fontSize: isMobile ? "10px" : "12px",
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                  {/* Legend outside the chart for mobile space saving */}
                  <div className="mt-4 p-2 border-t dark:border-gray-700">
                    <h3 className="text-sm font-semibold mb-2">Legend:</h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {statusDataForPie.map((item, index) => (
                        <div key={index} className="flex items-center text-xs text-muted-foreground">
                          <span
                            className="w-2 h-2 rounded-full mr-1 inline-block"
                            style={{ backgroundColor: item.color }}
                          ></span>
                          {item.name}
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>

                {/* 2. District-wise Project Distribution (Bar Chart) */}
                <Card
                  className="p-4 lg:col-span-2 border rounded-lg"
                  id="district-wise-distribution"
                >
                  <h2 className="text-lg font-semibold mb-3 text-foreground">
                    Project Count by District
                  </h2>
                  <div className="h-[400px] flex items-center justify-center">
                    {loadingDistrictwiseProject ? (
                      <LoadingSkeleton height="400px" />
                    ) : districtData.length === 0 ? (
                      <div className="text-center text-gray-500">
                        No district-wise project data available.
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={districtData}
                          margin={{
                            top: 10,
                            right: 10,
                            left: isMobile ? -20 : 0,
                            bottom: isMobile ? 100 : 80, // Generous margin for rotated mobile labels
                          }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke={darkMode ? "#4b5563" : "#e5e7eb"}
                          />
                          <XAxis
                            dataKey="district"
                            interval={0}
                            tick={<CustomizedXAxisTick isMobile={isMobile} />}
                            height={isMobile ? 110 : 90}
                          >
                            <Label
                              value="District"
                              position="bottom"
                              offset={isMobile ? 5 : 0}
                              className={`font-semibold ${isMobile ? 'text-xs' : 'text-sm'}`}
                            />
                          </XAxis>
                          <YAxis
                            tickFormatter={(value) => `${value}`}
                            className={`text-xs ${isMobile ? 'text-[10px]' : ''}`}
                            width={isMobile ? 30 : 50}
                          >
                            <Label
                              value="Projects"
                              angle={-90}
                              position="insideLeft"
                              style={{ textAnchor: "middle" }}
                              className={`font-semibold ${isMobile ? 'text-xs' : 'text-sm'}`}
                            />
                          </YAxis>
                          <Tooltip
                            cursor={{ fill: darkMode ? "#374151" : "#f3f4f6", opacity: 0.5 }}
                            contentStyle={{
                              backgroundColor: darkMode ? "#1f2937" : "#ffffff",
                              border: `1px solid ${darkMode ? "#4b5563" : "#e5e7eb"}`,
                              borderRadius: "6px",
                              fontSize: isMobile ? "10px" : "12px",
                            }}
                            formatter={(value) => [value, "Projects"]}
                          />
                          <Bar
                            dataKey="projects"
                            name="Number of Projects"
                            fill="#a78bfa" // Violet-400
                            radius={[4, 4, 0, 0]}
                            className="cursor-pointer transition-transform hover:scale-[1.01]"
                            onClick={handleBarClick}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </Card>
              </div>

              {/* === Detailed Analysis Section (TABBED UI) === */}
              <Card className="p-4 mt-6 border rounded-lg" id="detailed-analysis-tabs">
                <h2 className="text-xl font-bold mb-4 text-foreground">
                  Detailed Analysis
                </h2>

                <Tabs defaultValue="status-breakdown">
                  <TabsList className="grid w-full grid-cols-2 h-auto mb-4 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
                    <TabsTrigger value="status-breakdown" className="text-sm py-2 data-[state=active]:bg-background data-[state=active]:shadow-md data-[state=active]:text-primary transition-all">
                      Project Status Breakdown
                    </TabsTrigger>
                    <TabsTrigger value="overdue-analysis" className="text-sm py-2 data-[state=active]:bg-background data-[state=active]:shadow-md data-[state=active]:text-primary transition-all">
                      Overdue Project List
                    </TabsTrigger>
                  </TabsList>

                  {/* TAB 1: Project Status Breakdown (Stacked Bar Chart) */}
                  <TabsContent value="status-breakdown">
                    {/* Select Dropdown (Styled for better UX) */}
                    <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                      <label
                        htmlFor="district-select"
                        className="text-sm font-medium text-muted-foreground whitespace-nowrap"
                      >
                        Select District:
                      </label>
                      <select
                        id="district-select"
                        value={selectedDistrict ?? ""}
                        className="border border-input bg-background rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition-colors w-full sm:w-auto min-w-[200px]"
                        onChange={(e) => {
                          setSelectedDistrict(e.target.value);
                        }}
                      >
                        <option disabled value="">
                          Select a District
                        </option>
                        {DISTRICTS.map((district) => (
                          <option key={district} value={district}>
                            {district}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="h-[450px] md:h-[550px] flex items-center justify-center">
                      {loadingDistrictwiseStatus ? (
                        <LoadingSkeleton height="100%" width="100%" />
                      ) : projectAnalysisData.length === 0 ? (
                        <div className="text-center text-gray-500">
                          No status data available for **{selectedDistrict}**.
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={projectAnalysisData}
                            margin={{
                              top: 20,
                              right: 20,
                              left: isMobile ? -20 : 0,
                              bottom: isMobile ? 120 : 80, // Increased margin for mobile labels
                            }}
                          >
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke={darkMode ? "#4b5563" : "#e5e7eb"}
                            />
                            <XAxis
                              dataKey="name"
                              tick={<CustomizedXAxisTick isMobile={isMobile} />}
                              interval={0}
                              height={isMobile ? 130 : 90}
                            >
                              <Label
                                value="Project Name"
                                position="bottom"
                                offset={5}
                                className={`font-semibold ${isMobile ? 'text-xs' : 'text-sm'}`}
                              />
                            </XAxis>
                            <YAxis 
                                tickFormatter={(value) => `${value}`} 
                                className={`text-xs ${isMobile ? 'text-[10px]' : ''}`}
                                width={isMobile ? 30 : 50}
                            >
                              <Label
                                value="Tasks Count"
                                angle={-90}
                                position="insideLeft"
                                style={{ textAnchor: "middle" }}
                                className={`font-semibold ${isMobile ? 'text-xs' : 'text-sm'}`}
                              />
                            </YAxis>
                            <Tooltip
                              content={({ active, payload, label }) => <CustomTooltip active={active} payload={payload} label={label} isMobile={isMobile} />}
                              cursor={{ fill: darkMode ? "#374151" : "#f3f4f6", opacity: 0.5 }}
                              contentStyle={{
                                backgroundColor: darkMode ? "#1f2937" : "#ffffff",
                                border: `1px solid ${darkMode ? "#4b5563" : "#e5e7eb"}`,
                                borderRadius: "6px",
                              }}
                            />
                            <Legend
                              verticalAlign="top"
                              height={36}
                              iconSize={10}
                              iconType="circle"
                              formatter={(value) => (
                                <span className="text-sm font-medium text-foreground">
                                  {value}
                                </span>
                              )}
                            />
                            <Bar dataKey="NotStarted" name="Not Started" fill={STATUS_COLORS["Not Started"]} stackId="a" />
                            <Bar dataKey="InProgress" name="In Progress" fill={STATUS_COLORS["InProgress"]} stackId="a" />
                            <Bar dataKey="Completed" name="Completed" fill={STATUS_COLORS["Completed"]} stackId="a" />
                            <Bar dataKey="OnHold" name="On Hold" fill={STATUS_COLORS["OnHold"]} stackId="a" />
                            <Bar dataKey="Overdue" name="Overdue" fill={STATUS_COLORS["Overdue"]} stackId="a" />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </TabsContent>

                  {/* TAB 2: Overdue Project Analysis (Horizontal Bar Chart) */}
                  <TabsContent value="overdue-analysis">
                    <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                      <label
                        htmlFor="district-select-overdue"
                        className="text-sm font-medium text-muted-foreground whitespace-nowrap"
                      >
                        Select District:
                      </label>
                      <select
                        id="district-select-overdue"
                        value={selectedDistrictOverdue ?? ""}
                        className="border border-input bg-background rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition-colors w-full sm:w-auto min-w-[200px]"
                        onChange={(e) => {
                          setSelectedDistrictOverdue(e.target.value);
                        }}
                      >
                        <option disabled value="">
                          Select a District
                        </option>
                        {DISTRICTS.map((district) => (
                          <option key={district} value={district}>
                            {district}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="h-[450px] md:h-[550px] flex items-center justify-center">
                      {loadingProjectOverdue ? (
                        <LoadingSkeleton height="100%" width="100%" />
                      ) : overdueProjectsData.length === 0 ? (
                        <div className="text-center text-gray-500">
                          No overdue projects found for **{selectedDistrictOverdue}**.
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={overdueProjectsData}
                            layout="vertical"
                            margin={{
                              top: 20,
                              right: 30,
                              left: isMobile ? 100 : 150, // Critical: More margin for Y-axis labels
                              bottom: 30,
                            }}
                          >
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke={darkMode ? "#4b5563" : "#e5e7eb"}
                            />
                            <XAxis
                              type="number"
                              label={{
                                value: "Days",
                                position: "insideBottom",
                                offset: -5,
                                className: `font-semibold ${isMobile ? 'text-xs' : 'text-sm'}`
                              }}
                              className={`text-xs ${isMobile ? 'text-[10px]' : ''}`}
                            />
                            <YAxis
                              dataKey="contractor"
                              type="category"
                              width={isMobile ? 100 : 150}
                              tick={{ fontSize: isMobile ? 9 : 10, fill: darkMode ? '#d1d5db' : '#374151' }}
                              className={`text-xs ${isMobile ? 'text-[10px]' : ''}`}
                              // Responsive check for vertical bar chart to avoid label cut-off
                              // On small screens, we must accept some truncation.
                              tickFormatter={(value) => isMobile && value.length > 15 ? value.substring(0, 12) + '...' : value}
                            >
                              <Label
                                value="Contractor"
                                angle={-90}
                                position="insideLeft"
                                style={{ textAnchor: "middle" }}
                                className={`font-semibold ${isMobile ? 'text-xs' : 'text-sm'}`}
                              />
                            </YAxis>
                            <Tooltip
                              cursor={{ fill: darkMode ? "#374151" : "#f3f4f6", opacity: 0.5 }}
                              content={({ payload, label }) => {
                                if (!payload || payload.length === 0) return null;
                                const data = payload[0].payload;
                                return (
                                  <div className={`p-3 bg-card border border-border rounded-lg shadow-xl text-card-foreground backdrop-blur-sm ${isMobile ? 'text-xs' : 'text-sm'}`}>
                                    <p className="font-bold mb-1 text-primary">
                                      {data.projectName}
                                    </p>
                                    <p className="text-xs">Contractor: {data.contractor}</p>
                                    <p className="text-xs">Due Date: {data.dueDate}</p>
                                    <p className="text-xs font-semibold text-red-500">
                                      Days Delayed: {data.daysDelayed}
                                    </p>
                                  </div>
                                );
                              }}
                              contentStyle={{
                                backgroundColor: darkMode ? "#1f2937" : "#ffffff",
                                border: `1px solid ${darkMode ? "#4b5563" : "#e5e7eb"}`,
                                borderRadius: "6px",
                              }}
                            />
                            <Legend
                              verticalAlign="top"
                              height={36}
                              iconSize={10}
                              formatter={(value) => (
                                <span className="text-sm font-medium text-foreground">
                                  {value}
                                </span>
                              )}
                            />
                            {/* Bars are stacked */}
                            <Bar
                              dataKey="totalDays"
                              name="Total Project Duration"
                              fill="#9333ea" // Violet-600
                              stackId="a"
                              radius={[0, 4, 4, 0]}
                            />
                            <Bar
                              dataKey="daysDelayed"
                              name="Days Delayed"
                              fill="#ef4444" // Red-500
                              stackId="a"
                              radius={[0, 4, 4, 0]}
                            />
                            <ReferenceLine
                              x={0}
                              stroke={darkMode ? "#9ca3af" : "#000"}
                              strokeDasharray="3 3"
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </Card>
            </div>
          </main>
        </AdminLayout>
  );
};

export default Reports;
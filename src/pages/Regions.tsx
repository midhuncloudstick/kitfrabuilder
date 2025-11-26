import { useEffect, useState } from "react";
import { district, Region, RegionalHead } from "@/types/districts";
import DistrictCard from "../components/DistrictCard";
import RegionCard from "../components/RegionCard";
import {
  Loader2,
  LoaderCircle,
  Plus,
  Trash2,
  X,
  MapPin,
  Folder,
  UserRound,
  ChevronsRight,
} from "lucide-react";
import { toast } from "sonner";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { useDispatch } from "react-redux";
import { useAppSelector } from "@/redux/hooks";
import {
  createRegion,
  getDistricts,
  getRegionalHeads,
  getRegions,
  RemoveRegion,
  UpdateRegion,
  RemoveRegionHead,
} from "@/redux/slices/regionSlice";
import { AppDispatch } from "@/redux/store";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { User } from "@/types/user";
import AdminLayout from "@/layout/pages/AdminMainLayout";

const Regions = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const districts = useAppSelector((state) => state.region?.districts);
  const regionalHeads = useAppSelector((state) => state.region?.regionalHeads);
  const regionList = useAppSelector((state) => state.region?.regions);
  const permissions = useAppSelector((state) => state.permission?.permissions);

  const canEditRegions = permissions["Region Management"]?.find(
    (permission) => permission?.Permissions.name === "can edit region"
  )?.permission;
  const canListRegions = permissions["Region Management"]?.find(
    (permission) => permission?.Permissions.name === "can list regions"
  )?.permission;
  const canViewRegions = permissions["Region Management"]?.find(
    (permission) => permission?.Permissions.name === "can view region"
  )?.permission;

  const [regions, setRegions] = useState<Region[]>(regionList);
  const [selectedRegion, setSelectedRegion] = useState<Region | null>(null);
  const [activeTab, setActiveTab] = useState("overview"); // For the Detail panel tabs
  
  const [DeleteRegion, setDeleteRegion] = useState<Region | null>(null);
  const [updatedDistrictList, setUpdatedDistrictList] = useState<district[]>(
    []
  );

  const [newRegionName, setNewRegionName] = useState("");
  const [loading, setLoading] = useState(false);
  const [deleteloading, setdeleteLoading] = useState(false);
  const [Addloading, setAddLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [confirmRegionName, setConfirmRegionName] = useState("");
  const [isDetailPanelOpen, setIsDetailPanelOpen] = useState(false); // New state for mobile ux

  const [errorlist, setErrorList] = useState({
    name: "",
  });

  // --- Data Fetching ---

  const getDistrictList = async () => {
    await dispatch(getDistricts()).unwrap();
  };

  const getRegionsList = async () => {
    await dispatch(getRegions()).unwrap();
  };

  const getRegionalHeadList = async () => {
    await dispatch(getRegionalHeads()).unwrap();
  };

  // --- Handlers ---

  const handleRemoveAsignee = async (region_id: number) => {
    try {
      await dispatch(RemoveRegionHead(region_id)).unwrap();
      // After successfully removing the head, update the regions state
      setRegions((prevRegions) =>
        prevRegions.map((r) =>
          r.regionID === region_id
            ? { ...r, regionalHeadId: undefined, regionalHead: undefined }
            : r
        )
      );
      toast.success("Regional head removed successfully!");
    } catch (error) {
      toast.error("Failed to remove regional head.");
    }
  };

  const handleAddRegion = async () => {
    try {
      if (!newRegionName.trim()) {
        setErrorList((prevState) => ({
          ...prevState,
          name: "Please enter a region name",
        }));
        toast.error("Please enter a region name");
        return;
      }

      setAddLoading(true);
      await dispatch(
        createRegion({
          regionName: newRegionName,
        })
      ).unwrap();
      getRegionsList();

      setTimeout(() => {
        setAddLoading(false);
        setNewRegionName("");
        toast.success(`Created new region: ${newRegionName}`);
      }, 1000);
    } catch (error) {
      console.error(`Failed to Create Region`, error);
      toast.error("Failed to Create Region", {
        description: error?.error || "An unexpected error occurred.",
      });
    } finally {
      setAddLoading(false);
    }
  };

  const handleDeleteRegion = (regionToDelete: Region) => {
    setShowDeleteDialog(true);
    setDeleteRegion(regionToDelete);
  };

  const handleDistrictSelect = (district: district) => {
    if (!selectedRegion) return;

    // 1. Update the local districts state to remove this district from any other region
    const districtsWithRemoved = regions.map((r) => ({
      ...r,
      districts: r.districts?.filter(
        (d) => d.districtID !== district.districtID
      ),
    }));

    // 2. Add the district to the currently selected region
    const updatedRegions = districtsWithRemoved.map((r) => {
      if (r.regionID === selectedRegion.regionID) {
        const updatedDistrictsInRegion = r.districts
          ? [...r.districts, district]
          : [district];
        return {
          ...r,
          districts: updatedDistrictsInRegion,
        };
      }
      return r;
    });

    setRegions(updatedRegions);
    toast.success(
      `Added ${district.districtName} to ${selectedRegion.regionName}`
    );
    // Switch to Overview tab after assignment
    setActiveTab("overview");
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const result = regions.map((region) => ({
        region_id: region?.regionID,
        district_ids: region?.districts?.map((district) => district.districtID),
        regionalhead_id: region?.regionalHeadId ?? undefined,
      }));

      await dispatch(UpdateRegion(result)).unwrap();

      setTimeout(() => {
        setLoading(false);
        setIsDetailPanelOpen(false);
        setSelectedRegion(null); // Clear selection after save
      }, 1000);

      getRegionsList();
      toast.success("Changes Saved Successfully!");
    } catch (error) {
      console.error("Failed to Save Changes", error);
      toast.error("Failed to Save Changes", {
        description: error?.message || "An unexpected error occurred.",
      });
    }
  };

  const handleDelete = async () => {
    try {
      if (confirmRegionName !== DeleteRegion?.regionName) {
        toast.error("Region name doesn't match");
        return;
      }

      setdeleteLoading(true);
      await dispatch(RemoveRegion(DeleteRegion?.regionID)).unwrap();
      getRegionsList();

      setTimeout(() => {
        setdeleteLoading(false);
        setShowDeleteDialog(false);
        setConfirmRegionName("");
        toast.success(`Deleted region: ${DeleteRegion?.regionName}`);
        if (selectedRegion?.regionID === DeleteRegion?.regionID) {
          setSelectedRegion(null);
          setIsDetailPanelOpen(false);
        }
      }, 1000);
    } catch (error) {
      console.error(`Failed to Delete Region`, error);
      toast.error("Failed to Delete Region", {
        description: error?.error || "An unexpected error occurred.",
      });
    } finally {
      setdeleteLoading(false);
    }
  };

  const handleRegionSelect = (region: Region) => {
    setSelectedRegion(region);
    setIsDetailPanelOpen(true);
    setActiveTab("overview");
  };

  const handleDeselectDistrict = async (district: district) => {
    try {
      const targetRegion = regions.find((region) =>
        region?.districts?.some((d) => d?.districtID === district?.districtID)
      );

      if (!targetRegion) {
        return;
      }

      const updatedRegions = regions.map((region) => {
        if (region?.regionID === targetRegion.regionID) {
          return {
            ...region,
            districts: region.districts.filter(
              (d) => d?.districtID !== district?.districtID
            ),
          };
        }
        return region;
      });

      setRegions(updatedRegions);
      toast.success(
        `Removed ${district.districtName} from ${targetRegion.regionName}`
      );
    } catch (error) {
      console.error(`Failed to Remove District`, error);
      toast.error("Failed to Remove District", {
        description: error?.error || "An unexpected error occurred.",
      });
    }
  };

  const handleChangeRegionalHead = (regionId: string, newHeadId: string) => {
    const head: RegionalHead | undefined = regionalHeads.find(
      (h) => h.ID === Number(newHeadId)
    );

    setRegions((prevRegions) =>
      prevRegions.map((r) =>
        r.regionID === Number(regionId)
          ? {
              ...r,
              regionalHeadId: newHeadId ? Number(newHeadId) : undefined,
              regionalHead: head,
            }
          : r
      )
    );
  };

  // --- Effects ---

  // Update list of unassigned districts
  useEffect(() => {
    const assignedDistrictIDs = regions
      ?.flatMap((region) => region?.districts || [])
      ?.map((district) => district?.districtID)
      .filter(Boolean);

    const unassignedDistricts = districts?.filter(
      (district) => !assignedDistrictIDs?.includes(district?.districtID)
    );

    setUpdatedDistrictList(unassignedDistricts);
  }, [regions, districts]);

  // Initial Data Fetch
  useEffect(() => {
    const fetchData = async () => {
      setInitialLoading(true);
      await Promise.all([
        getRegionalHeadList(),
        getDistrictList(),
        getRegionsList(),
      ]);
      setInitialLoading(false);
    };
    fetchData();
  }, []);

  // Sync Redux state with local state
  useEffect(() => {
    setRegions(regionList);
  }, [regionList]);

  // Permission check
  useEffect(() => {
    if (!canListRegions && !initialLoading) {
      navigate("/");
    }
  }, [canListRegions, initialLoading]);

  // --- Loading Skeleton ---

  const LoadingSkeleton = () => (
    <Card className="min-h-[70vh] border-none shadow-none animate-pulse p-4">
      <CardHeader>
        <div className="h-8 bg-gray-200 rounded w-64 mb-2"></div>
        <div className="h-5 bg-gray-200 rounded w-48"></div>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-12 gap-8">
          {/* Regions Column */}
          <div className="md:col-span-4 space-y-4">
            <div className="h-6 bg-gray-200 rounded w-40 mb-4"></div>
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
            ))}
            <div className="h-12 bg-gray-200 rounded-lg"></div>
          </div>
          {/* Districts Column */}
          <div className="md:col-span-8 space-y-4">
            <div className="h-6 bg-gray-200 rounded w-40 mb-4"></div>
            <div className="h-8 bg-gray-200 rounded w-full mb-4"></div>
            <div className="grid grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-20 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  // Helper component for Regional Head assignment in Detail Panel
  const RegionalHeadAssignment = ({ region, regionalHeads, onChangeHead, removeHead, canEdit }: { region: Region, regionalHeads: User[], onChangeHead: (regionId: string, newHeadId: string) => void, removeHead: (regionId: number) => void, canEdit: boolean }) => {
    const currentHead = regionalHeads?.find(
      (head) => head?.ID === region?.regionalHeadId
    );

    const [isEditing, setIsEditing] = useState(false);

    if (!canViewRegions) return null;

    return (
      <div className="flex items-center space-x-2 p-3 bg-secondary/50 rounded-lg border border-border/50">
        <UserRound className="w-5 h-5 text-primary" />
        <span className="font-medium text-gray-700">Regional Head:</span>
        {!isEditing && (
          <div className="flex items-center flex-wrap">
            <Badge variant="default" className="bg-primary hover:bg-primary/90">
              {currentHead?.username || "Unassigned"}
            </Badge>
            {canEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="ml-4 h-7 text-xs"
              >
                Change Head
              </Button>
            )}
            {region?.regionalHeadId && canEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  removeHead(region?.regionID);
                }}
                className="ml-2 h-7 text-xs text-red-500 hover:text-red-700 hover:bg-red-50"
              >
                Remove
              </Button>
            )}
          </div>
        )}
        {isEditing && canEdit && (
          <div className="flex items-center ml-2">
            <Select
              value={region?.regionalHeadId?.toString() || ""}
              onValueChange={(value: string) => {
                onChangeHead(region?.regionID?.toString(), value);
                setIsEditing(false);
              }}
            >
              <SelectTrigger className={`w-[200px] !h-8 text-xs`}>
                <SelectValue placeholder="Select Head" />
              </SelectTrigger>

              <SelectContent className="!max-h-60 overflow-y-auto">
                <SelectItem value="" className="text-muted-foreground">
                  Unassign
                </SelectItem>
                {regionalHeads
                  ?.filter(
                    (user) => user.zoneId === region?.regionID?.toString()
                  )
                  .map((regionHead) => (
                    <SelectItem
                      key={regionHead?.ID}
                      value={regionHead?.ID?.toString()}
                    >
                      {regionHead?.username}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)} className="ml-2 h-7 text-xs">
                Cancel
            </Button>
            {regionalHeads?.filter(
              (user) => user.zoneId === region?.regionID?.toString()
            )?.length === 0 && (
              <Badge variant="outline" className="text-orange-500 ml-2 h-7 text-xs">
                No users available for this zone
              </Badge>
            )}
          </div>
        )}
      </div>
    );
  };
  
  // --- Render ---

  return (
    <div>
     <AdminLayout>
            <div className="flex-1">
              {initialLoading ? (
                <LoadingSkeleton />
              ) : (
                <Card className="min-h-[80vh] border-none shadow-none bg-card p-4">
                  <div className="mx-auto">
                    {/* Header Section */}
                    <div className="flex justify-between items-start mb-6 flex-wrap gap-4">
                      <div>
           <h1 className="text-3xl font-extrabold bg-gradient-background inline bg-clip-text text-transparent">
                          Region Management
                        </h1>
            <p className="text-sm text-muted-foreground mt-1">
                          Organize districts and assign regional heads.
                        </p>
                      </div>
                      {canEditRegions && selectedRegion && (
                        <Button
                          onClick={handleSubmit}
                          className="bg-primary hover:bg-primary/90 transition-colors"
                        >
                          {loading ? (
                            <span className="flex items-center">
                              Saving
                              <Loader2 className="animate-spin ml-2 h-4 w-4" />
                            </span>
                          ) : (
                            <span className="flex items-center">
                              <ChevronsRight className="h-4 w-4 mr-2" />
                              Save Changes
                            </span>
                          )}
                        </Button>
                      )}
                    </div>
                    <Separator className="mb-8" />

                    {/* Main Content Grid (Master-Detail) */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      {/* --- Regions Column (Master) --- */}
                      <div
                        className={`lg:col-span-4 transition-all duration-300 relative ${
                          isDetailPanelOpen && selectedRegion
                            ? "hidden lg:block" // Hide on mobile when detail is open
                            : "block"
                        }`}
                      >
                        <h2 className="text-xl font-semibold flex items-center mb-4">
                          <Folder className="w-5 h-5 mr-2 text-primary" />
                          Regions ({regions?.length})
                        </h2>

                        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2 mb-4">
                          {regions?.map((region) => (
                            <RegionCard
                              key={region?.regionID}
                              region={region}
                              onSelectRegion={handleRegionSelect}
                              isSelected={
                                selectedRegion?.regionID === region?.regionID
                              }
                              onDeleteRegion={handleDeleteRegion}
                              canEditRegions={canEditRegions}
                              canViewRegions={canViewRegions}
                            />
                          ))}
                        </div>

                        {/* Add Region Footer Section */}
                        {permissions["Region Management"]?.find(
                            (permission) =>
                              permission?.Permissions.name ===
                              "can create region"
                          )?.permission && (
                            <div className="sticky bottom-0 bg-card p-4 border-t rounded-b-xl border-border">
                              <div className="flex items-center space-x-2">
                                <Input
                                  type="text"
                                  placeholder="New region name"
                                  value={newRegionName}
                                  onChange={(e) => {
                                    setErrorList({ name: "" });
                                    setNewRegionName(e.target.value);
                                  }}
                                  className="flex-1 border-border focus-visible:ring-primary"
                                />
                                <Button
                                  onClick={handleAddRegion}
                                  disabled={Addloading || !newRegionName.trim()}
                                  className="bg-primary hover:bg-primary/90"
                                >
                                  {Addloading ? (
                                    <LoaderCircle className="animate-spin w-4 h-4" />
                                  ) : (
                                    <Plus className="w-4 h-4" />
                                  )}
                                </Button>
                                {newRegionName.trim() && (
                                  <Button
                                    variant="destructive"
                                    size="icon"
                                    onClick={() => {
                                      setErrorList({ name: "" });
                                      setNewRegionName("");
                                    }}
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                )}
                              </div>
                              {errorlist?.name && (
                                <p className="text-red-500 text-xs mt-1">
                                  *{errorlist.name}
                                </p>
                              )}
                            </div>
                          )}
                      </div>

                      {/* --- Detail/Assignment Panel (Detail) --- */}
                      <div
                        className={`lg:col-span-8 transition-all duration-300 ${
                          isDetailPanelOpen && selectedRegion
                            ? "block"
                            : "hidden lg:block"
                        }`}
                      >
                        {selectedRegion ? (
                          <Tabs
                            value={activeTab}
                            onValueChange={setActiveTab}
                            className="w-full"
                          >
                            <div className="flex items-center justify-between mb-4 flex-wrap">
                              <h3 className="text-2xl font-bold text-primary flex items-center">
                                <Folder className="w-6 h-6 mr-2" />
                                {selectedRegion.regionName}
                                <Badge variant="secondary" className="ml-3 text-sm">
                                  {selectedRegion.districts?.length || 0} Districts
                                </Badge>
                              </h3>
                              <div className="flex items-center space-x-2">
                                <TabsList>
                                  <TabsTrigger value="overview">
                                    Overview
                                  </TabsTrigger>
                                  <TabsTrigger value="assign">
                                    Assign Districts
                                  </TabsTrigger>
                                </TabsList>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedRegion(null);
                                    setIsDetailPanelOpen(false);
                                  }}
                                  className="lg:hidden text-muted-foreground hover:bg-secondary"
                                >
                                  <MapPin className="w-4 h-4 mr-1" />
                                  Regions List
                                </Button>
                              </div>
                            </div>

                            <TabsContent value="overview">
                              <Card className="p-6 border-primary/20 min-h-[50vh]">
                                <CardHeader className="p-0 mb-4">
                                  <CardTitle className="text-xl font-semibold">
                                    Region Details
                                  </CardTitle>
                                  <p className="text-sm text-muted-foreground">
                                    Manage regional head and view assigned
                                    districts.
                                  </p>
                                </CardHeader>
                                <Separator className="mb-6" />

                                {/* Regional Head Assignment */}
                                <RegionalHeadAssignment
                                  region={selectedRegion}
                                  regionalHeads={regionalHeads}
                                  onChangeHead={handleChangeRegionalHead}
                                  removeHead={handleRemoveAsignee}
                                  canEdit={canEditRegions}
                                />
                                
                                {/* Assigned Districts List */}
                                <div className="mt-8">
                                  <h4 className="text-lg font-semibold mb-3 flex items-center text-gray-800">
                                    <MapPin className="w-5 h-5 mr-2 text-primary/80" />
                                    Assigned Districts
                                  </h4>
                                  <div className="flex flex-wrap gap-2 max-h-[30vh] overflow-y-auto p-1">
                                    {selectedRegion.districts?.length ? (
                                      selectedRegion.districts.map(
                                        (district) => (
                                          <div
                                            key={district?.districtID}
                                            className="flex items-center bg-primary/10 text-primary border border-primary/30 rounded-full px-3 py-1 text-sm font-medium"
                                          >
                                            {district?.districtName}
                                            {canEditRegions && (
                                              <button
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  handleDeselectDistrict(
                                                    district
                                                  );
                                                }}
                                                className="ml-2 p-0.5 rounded-full hover:bg-primary/20 transition-colors"
                                                title={`Remove ${district.districtName}`}
                                              >
                                                <X className="w-3 h-3 text-primary" />
                                              </button>
                                            )}
                                          </div>
                                        )
                                      )
                                    ) : (
                                      <p className="text-muted-foreground text-sm py-4 w-full text-center border-dashed border p-4 rounded-lg">
                                        No districts assigned to this region.
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </Card>
                            </TabsContent>

                            <TabsContent value="assign">
                              <Card className="p-6 border-primary/20 min-h-[50vh]">
                                <CardHeader className="p-0 mb-4">
                                  <CardTitle className="text-xl font-semibold">
                                    Unassigned Districts
                                  </CardTitle>
                                  <p className="text-sm text-muted-foreground">
                                    Click on a district to assign it to{" "}
                                    <span className="font-semibold text-primary">
                                      {selectedRegion.regionName}
                                    </span>
                                    .
                                  </p>
                                </CardHeader>
                                <Separator className="mb-6" />
                                <CardContent className="p-0 max-h-[50vh] overflow-y-auto">
                                  {updatedDistrictList?.length === 0 ? (
                                    <p className="text-center text-gray-500 py-12 border-dashed border p-4 rounded-lg">
                                      All available districts are currently assigned.
                                    </p>
                                  ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                      {updatedDistrictList?.map((district) => (
                                        <DistrictCard
                                          key={district?.districtID}
                                          district={district}
                                          onSelect={handleDistrictSelect}
                                          isSelected={false} // Always false in the unassigned list
                                        />
                                      ))}
                                    </div>
                                  )}
                                </CardContent>
                              </Card>
                            </TabsContent>
                          </Tabs>
                        ) : (
                          <div className="flex flex-col items-center justify-center h-full min-h-[50vh] text-center text-muted-foreground p-4 rounded-lg border border-dashed">
                            <ChevronsRight className="w-8 h-8 mb-4 text-primary" />
                            <p className="text-lg font-medium">
                              Select a Region to Manage
                            </p>
                            <p className="text-sm">
                              The district assignment and regional head management
                              panel will appear here.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              )}
            </div>
         </AdminLayout>

      {/* Delete Region Dialog (AlertDialog) */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-destructive">
              Delete Region: {DeleteRegion?.regionName}
            </AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. All assigned districts will become
              unassigned. Please type "
              <span className="font-bold">{DeleteRegion?.regionName}</span>" to
              confirm.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <Input
              placeholder="Enter Region name"
              value={confirmRegionName}
              onChange={(e) => setConfirmRegionName(e.target.value)}
              className="focus-visible:ring-destructive"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setShowDeleteDialog(false);
                setConfirmRegionName("");
                setDeleteRegion(null);
              }}
            >
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={
                confirmRegionName !== DeleteRegion?.regionName || deleteloading
              }
            >
              {deleteloading ? (
                <div className="flex items-center gap-2">
                  <span>Deleting</span>
                  <LoaderCircle className="animate-spin w-4 h-4" />
                </div>
              ) : (
                <span>Delete Region</span>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Regions;
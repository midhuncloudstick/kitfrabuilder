import { useState } from "react";
import { District, Region } from "@/types/districts";
import { districts as initialDistricts, initialRegions } from "@/data/kerala";
import DistrictCard from "../components/DistrictCard";
import RegionCard from "../components/RegionCard";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import Header from "@/components/Header";
import RegionCardCopy from "@/components/RegionCard copy";
import { useNavigate } from "react-router-dom";

const CopyRegions = () => {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(false);
  const [devMode, setDevMode] = useState(false);
  const [districts, setDistricts] = useState<District[]>(initialDistricts);
  const [regions, setRegions] = useState<Region[]>(initialRegions);
  const [selectedDistrict, setSelectedDistrict] = useState<District | null>(
    null
  );
  const [OpenDistrict, setOpenDistrict] = useState<true | false>(false);
  const [OpenAdd, setOpenAdd] = useState<true | false>(false);
  const [selectedRegion, setSelectedRegion] = useState<Region | null>(null);
  const [newRegionName, setNewRegionName] = useState("");
  const handleAddRegion = () => {
    if (!newRegionName.trim()) {
      toast.error("Please enter a region name");
      return;
    }

    const newRegion: Region = {
      id: regions.length + 1,
      name: newRegionName,
      districts: []
    };

    setRegions([...regions, newRegion]);
    setNewRegionName("");
    toast.success(`Created new region: ${newRegionName}`);
    setOpenAdd(false)

  };

  const handleDeleteRegion = (regionToDelete: Region) => {
    // First, release all districts from this region
    const updatedDistricts = districts.map((d) =>
      d.regionId === regionToDelete.id ? { ...d, regionId: null } : d
    );

    const updatedRegions = regions.filter((r) => r.id !== regionToDelete.id);
    setDistricts(updatedDistricts);
    setRegions(updatedRegions);
    toast.success(`Deleted region: ${regionToDelete.name}`);
  };

  const handleDistrictSelect = (district: District) => {
    setSelectedDistrict(district);
    const updatedDistricts = districts.map((d) =>
      d.id === district.id ? { ...d, regionId: selectedRegion.id } : d
    );
    const updatedRegions = regions.map((r) => {
      if (r.id === selectedRegion.id) {
        return {
          ...r,
          districts: [...r.districts, district]
        };
      } else {
        return {
          ...r,
          districts: r.districts.filter((d) => d.id !== district.id)
        };
      }
    });
    setDistricts(updatedDistricts);
    setRegions(updatedRegions);
    toast.success(`Added ${selectedDistrict.name} to ${selectedRegion.name}`);
    setSelectedDistrict(null);
    toast(
      "Select a region to add this district to, or click the district again to deselect"
    );
  };

  const handleRegionSelect = (region: Region) => {
    setSelectedRegion(region);
    setOpenDistrict(true);
  };

  const handleDeselectDistrict = (district: District) => {
    const updatedDistricts = districts.map((d) =>
      d.id === district.id ? { ...d, regionId: null } : d
    );

    const updatedRegions = regions.map((region) => ({
      ...region,
      districts: region.districts.filter((d) => d.id !== district.id)
    }));

    setDistricts(updatedDistricts);
    setRegions(updatedRegions);
    toast.success(`Removed ${district.name} from region`);
  };

  const unassignedDistricts = districts.filter(
    (district) => district.regionId === null
  );
  return (
    <SidebarProvider>
      <div className="min-h-screen bg-[#FBFDFF] dark:bg-[#042F6B] flex w-full flex-col">
        <Header  />
        <div className="flex flex-1">
          <AppSidebar />
          <div className="flex-1 p-4">
            <div className="min-h-screen bg-gray-50 py-4">
              <div className=" mx-auto px-4">
                <div className=" mb-8">
                  <h1 className="text-4xl font-bold text-gray-900 mb-2">
                    Kerala Region Manager
                  </h1>
                  <p className="text-gray-600">
                    Organize districts into administrative regions
                  </p>
                </div>

                {selectedRegion && (
                  <div className="bg-secondary p-4 rounded-lg mb-8 text-center">
                    <p className="text-secondary-foreground">
                      Select a District add to{" "}
                      <strong>{selectedRegion.name}</strong>.
                    </p>
                  </div>
                )}

                <div
                  
                  className="grid md:grid-cols-2 gap-8"
                >
                  <div onClick={() => {
                    if (selectedRegion) {
                      setSelectedRegion(null);
                      setOpenDistrict(false)
                    }
                  }} className=" space-y-4">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-semibold">Regions</h2>
                      {!OpenAdd&&(<div className="flex items-center space-x-2">
                        <button
                          onClick={()=>setOpenAdd(true)}
                          className="bg-primary text-white text-sm p-2 rounded-lg hover:bg-primary/90 transition-colors"
                        >
                          Add Region
                        </button>
                      </div>)}
                      {OpenAdd&&(<div className="flex items-center space-x-2">
                        <input
                          type="text"
                          placeholder="New region name"
                          value={newRegionName}
                          onChange={(e) => setNewRegionName(e.target.value)}
                          className="px-3 py-1 border rounded-lg text-sm"
                        />
                        <button
                          onClick={handleAddRegion}
                          className="bg-primary text-white p-2 rounded-lg hover:bg-primary/90 transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>)}
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                      {regions.map((region) => (
                        <div key={region.id} className="relative group">
                          <RegionCardCopy
                            region={region}
                            onSelectRegion={handleRegionSelect}
                            onDeselectDistrict={handleDeselectDistrict}
                            isSelected={selectedRegion?.id === region.id}
                          />
                          <button
                            onClick={() => handleDeleteRegion(region)}
                            className="absolute top-2 right-2 p-1.5 rounded-full bg-white shadow opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  {OpenDistrict && (
                    <div className="space-y-4">
                      <h2 className="text-xl font-semibold mb-4">
                        Available Districts
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {unassignedDistricts.map((district) => (
                          <DistrictCard
                            key={district.id}
                            district={district}
                            onSelect={handleDistrictSelect}
                            isSelected={selectedDistrict?.id === district.id}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default CopyRegions;

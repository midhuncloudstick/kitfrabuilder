import { Region, District } from "../types/districts";
import { Folder, X } from "lucide-react";

interface RegionCardProps {
  region: Region;
  onSelectRegion: (region: Region) => void;
  onDeselectDistrict?: (district: District) => void;
  isSelected: boolean;
}

const RegionCardCopy = ({
  region,
  onSelectRegion,
  onDeselectDistrict,
  isSelected
}: RegionCardProps) => {
  return (
    <div
      className={`p-4 relative rounded-lg transition-all duration-300 ${
        isSelected
          ? "bg-secondary text-secondary-foreground shadow-lg"
          : "bg-white hover:shadow-md"
      }`}
    >
      <div className="absolute bottom-4 right-8 text-xs">
        {!isSelected&&(<button
          className={`border border-gray-300 ${isSelected ? "bg-[#ffffff6c] text-white" : "bg-gray-200 text-gray-600"} px-2 py-1 rounded`}
          onClick={() => onSelectRegion(region)}
        >
          Add District
        </button>)}
      </div>
      <div className="flex items-center space-x-2 cursor-pointer">
        <Folder className="w-5 h-5" />
        <span className="font-medium">{region.name}</span>
      </div>
      <div
        className={`mt-2 text-sm ${
          isSelected ? "text-white" : "text-gray-600"
        } `}
      >
        {region.districts.length} districts
      </div>
      {region.districts.length > 0 && onDeselectDistrict && (
        <div className="grid grid-cols-2 gap-2 mt-2 w-[80%]">
          {region.districts.map((district) => (
            <div
              key={district.id}
              className={`text-sm p-2 bg-gray-200 ${isSelected&&"text-gray-600"} rounded flex items-center justify-between group`}
            >
              <span>{district.name}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeselectDistrict(district);
                }}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4 hover:text-red-500" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RegionCardCopy;

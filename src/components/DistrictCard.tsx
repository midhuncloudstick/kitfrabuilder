import { district } from "@/types/districts";
import { PlusCircle, MapPin } from "lucide-react";

interface DistrictCardProps {
  district: district;
  onSelect: (district: district) => void;
  isSelected: boolean;
}

const DistrictCard = ({ district, onSelect }: DistrictCardProps) => {
  return (
    <button
      type="button"
      className="p-4 rounded-lg border-2 border-dashed border-gray-300 bg-white hover:bg-primary/10 hover:border-primary transition-all duration-200 cursor-pointer group flex items-center justify-between shadow-sm"
      onClick={() => onSelect(district)}
    >
      <div className="flex items-center space-x-3">
        <MapPin
          className="w-5 h-5 text-muted-foreground group-hover:text-primary"
        />
        <span className="font-medium text-base text-gray-800 group-hover:text-primary">
          {district.districtName}
        </span>
      </div>
      <PlusCircle
        className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors"
      />
    </button>
  );
};

export default DistrictCard;
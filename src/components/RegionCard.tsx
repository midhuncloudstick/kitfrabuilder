import { Region } from "../types/districts";
import { Folder, Trash2, UserRound } from "lucide-react";

interface RegionCardProps {
  region: Region;
  onSelectRegion: (region: Region) => void;
  isSelected: boolean;
  onDeleteRegion: (region: Region) => void;
  canEditRegions: boolean;
  canViewRegions: boolean;
}

const RegionCard = ({
  region,
  onSelectRegion,
  isSelected,
  onDeleteRegion,
  canEditRegions,
  canViewRegions,
}: RegionCardProps) => {
  return (
    <div
      className={`p-4 relative border rounded-lg transition-all duration-300 cursor-pointer group flex justify-between items-center ${
        isSelected
          ? "border-l-4 border-primary bg-primary/5 shadow-md"
          : "border-border hover:bg-secondary/50 hover:border-gray-300"
      }`}
      onClick={() => {
        onSelectRegion(region);
      }}
    >
      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-2">
          <Folder className="w-4 h-4 text-primary" />
          <span className="font-semibold text-base truncate">
            {region?.regionName}
          </span>
        </div>
        {canViewRegions && (
          <div className="mt-1 flex items-center text-sm text-muted-foreground space-x-3">
            <div className="flex items-center">
              <UserRound className="w-3 h-3 mr-1" />
              <span>{region?.regionalHead?.username || "No Head"}</span>
            </div>
            <span className="text-gray-400">|</span>
            <span>{region?.districts?.length || 0} Districts</span>
          </div>
        )}
      </div>

      {/* Delete Button */}
      {canEditRegions && (
        <button
          onClick={(e) => {
            e.stopPropagation(); // Prevent card selection
            onDeleteRegion(region);
          }}
          className="ml-4 p-1.5 rounded-full bg-card shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/10 border border-transparent hover:border-destructive/30"
          title="Delete Region"
        >
          <Trash2 className="w-4 h-4 text-destructive" />
        </button>
      )}
    </div>
  );
};

export default RegionCard;
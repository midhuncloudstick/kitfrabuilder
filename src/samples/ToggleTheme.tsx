import { X, Palette } from "lucide-react";
import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";

// Grouped and organized color palettes for better UX
const colorPalettes = {
  "Earthy Tones": [
    { "name": "Ivory Glow", "color": "#fff2df" },
    { "name": "Sunburst Gold", "color": "#FFD65A" },
    { "name": "Golden Sand", "color": "#d9ad7c" },
    { "name": "Antique Bronze", "color": "#a2836e" },
    { "name": "Rustic Bronze", "color": "#B17457" },
    { "name": "Espresso Wood", "color": "#674d3c" }
  ],
  "Berry Tones": [
    { "name": "Blush Petal", "color": "#f9d5e5" },
    { "name": "Peach Blossom", "color": "#eeac99" },
    { "name": "Rosewood", "color": "#e06377" },
    { "name": "Crimson Velvet", "color": "#c83349" },
    { "name": "Electric Rose", "color": "#E50046" },
    { "name": "Plum Wine", "color": "#3B1C32" }
  ],
  "Cool Tones": [
    { "name": "Olive Meadow", "color": "#809D3C" },
    { "name": "Mint Frost", "color": "#B5CFB7" },
    { "name": "Cloudy Sky", "color": "#bccad6" },
    { "name": "Slate Blue", "color": "#8d9db6" },
    { "name": "Crystal Lake", "color": "#87bdd8" },
    { "name": "Aqua Breeze", "color": "#7BD3EA" }
  ],
  "Deep Tones": [
    { "name": "Forest Depth", "color": "#0D4715" },
    { "name": "Ocean Breeze", "color": "#5b9aa0" },
    { "name": "Stormy Night", "color": "#667292" },
    { "name": "Midnight Blue", "color": "#000957" },
    { "name": "Amethyst Haze", "color": "#b8a9c9" },
    { "name": "Royal Plum", "color": "#622569" }
  ]
};

export function ThemeToggle() {
  const [theme, setTheme] = useState(() => {
    // Load theme from localStorage
    return localStorage.getItem("Localtheme") || "light"; 
  });

  useEffect(() => {
    // Apply theme
    document.documentElement.setAttribute("data-theme", theme); 
    // Save theme
    localStorage.setItem("Localtheme", theme); 
  }, [theme]);

  // Use a minimal, dedicated component for a color swatch
  const ColorSwatch = ({ name, color, isSelected, onClick }) => (
    <button
      onClick={onClick}
      className={`w-8 h-8 rounded-full border border-border transition-all duration-200 cursor-pointer ${
        isSelected ? "ring-2 ring-offset-2 ring-primary ring-offset-background" : "hover:scale-110"
      }`}
      style={{ backgroundColor: color }}
      title={name}
    />
  );

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold flex items-center gap-2">
        <Palette className="w-5 h-5 text-primary" /> Theme Color Selection
      </h3>
      <p className="text-sm text-muted-foreground">
          Customize the primary accent color of your application interface.
      </p>

      {/* Default/Reset Button */}
      <div className="flex flex-col gap-2">
        <Label className="font-semibold text-sm">Default / Reset</Label>
        <button
          onClick={() => setTheme("light")}
          className={`w-8 h-8 rounded-full text-sm font-semibold border dark:border-white border-gray-400 transition shadow-sm ${
            theme === "light" ? "ring-2 ring-offset-2 ring-primary ring-offset-background" : "hover:scale-105"
          }`}
          style={{ backgroundColor: "white", color: "black" }}
          title="Reset to Light Theme"
        >
          <span className="flex items-center justify-center">
            <X size={16} />
          </span>
        </button>
      </div>


      {/* Theme Palettes Grid */}
      {Object.entries(colorPalettes).map(([groupName, colors]) => (
        <div key={groupName} className="space-y-3">
          <Label className="font-semibold text-sm">{groupName}</Label>
          <div className="grid grid-cols-6 gap-3">
            {colors.map((themeColor) => (
              <ColorSwatch
                key={themeColor.name}
                name={themeColor.name}
                color={themeColor.color}
                isSelected={theme === themeColor.name}
                onClick={() => setTheme(themeColor.name)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
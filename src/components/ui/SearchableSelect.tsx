import * as Popover from "@radix-ui/react-popover";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

interface Item {
  id: string | number;
  label: string; // display value (e.g., company_name or name)
}

interface SearchableSelectProps {
  items: Item[];
  selectedId?: string | number;
  onSelect: (id: string | number) => void;
  placeholder?: string;
  filterOutIds?: (string | number)[];
  deduplicate?: boolean;
  onDuplicate?: () => void;
  widthClass?: string;
  isItemDisabled?: (item: Item) => boolean;
  disabled?: boolean;
}

export function SearchableSelect({
  items,
  selectedId,
  onSelect,
  placeholder = "Select an item",
  filterOutIds = [],
  deduplicate = false,
  onDuplicate,
  widthClass = "",
  disabled,
}: SearchableSelectProps) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  

  // Filter items by search and exclude already selected ones
  const filtered = items
    .filter((item) => !filterOutIds.includes(item.id))
    .filter((item) => item.label.toLowerCase().includes(search.toLowerCase()));

  // Handle item selection, and check for duplicates
  const handleSelect = (id: string | number) => {
    if (deduplicate && filterOutIds.includes(id)) {
      onDuplicate?.();
      return;
    }
    onSelect(id);
    setOpen(false);
    setSearch(""); // Reset the search input after selection
  };

  return (
    <Popover.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!disabled) {
          setOpen(nextOpen);
        }
      }}
    >
      <Popover.Trigger asChild>
  <div className="relative">
    <button
      type="button"
      disabled={disabled}
      className={`h-10 w-full px-3 py-2 border rounded-md text-left text-sm ${
        disabled ? "bg-background text-gray-400 cursor-not-allowed" : "bg-background"
      } ${widthClass}`}
    >
      {selectedId
        ? items.find((item) => item.id === selectedId)?.label
        : placeholder}
    </button>
    <div className="absolute top-3 right-2">
      <ChevronDown
        size={18}
        className={`${
          disabled ? "text-gray-300" : "text-gray-500"
        }`}
      />
    </div>
  </div>
</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className={`rounded-md border bg-background p-2 shadow-md ${widthClass}`}
          align="start"
        >
          {/* Search input */}
          <input
            type="text"
            placeholder="Search..."
            className="w-full mb-2 rounded border px-2 py-1 text-sm bg-background"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {/* List of filtered items */}
          <ul className="max-h-60 w-full overflow-y-auto text-sm">
            {filtered.length > 0 ? (
              filtered.map((item) => (
                <li
                  key={item.id}
                  className="cursor-pointer rounded px-2 py-1 hover:bg-gray-100 dark:hover:bg-accent"
                  onClick={() => handleSelect(item.id)}
                >
                  {item.label}
                </li>
              ))
            ) : (
              <li className="px-2 py-1 text-gray-400">No items found</li>
            )}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

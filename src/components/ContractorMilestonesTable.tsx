import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, ChevronDown, ChevronRight, Pencil, CheckCircle, XCircle } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "lucide-react";

interface Milestone {
  id: string;
  title: string;
  description: string;
  dueDate: Date;
  status: string;
  fundAllocation: number;
}

interface MilestonesTableProps {
  milestones: Milestone[];
  onAddMilestone: () => void;
  onRemoveMilestone: (id: string) => void;
}

const sampleMilestones: Milestone[] = [
  {
    id: "1",
    title: "Foundation Work Completion",
    description: "Complete the foundation work including excavation, reinforcement, and concrete pouring for the main building structure.",
    dueDate: new Date(2024, 5, 15),
    status: "Milestone Requested",
    fundAllocation: 2500000
  },
  {
    id: "2",
    title: "Structural Framework",
    description: "Erection of structural steel framework and completion of all column and beam work up to the roof level.",
    dueDate: new Date(2024, 7, 30),
    status: "Not Started",
    fundAllocation: 3500000
  },
  {
    id: "3",
    title: "MEP Installation",
    description: "Installation of Mechanical, Electrical, and Plumbing systems throughout the building.",
    dueDate: new Date(2024, 9, 20),
    status: "Approved",
    fundAllocation: 1800000
  },
  {
    id: "4",
    title: "Interior Finishing",
    description: "Complete all interior works including flooring, wall finishing, ceiling work, and woodwork installation.",
    dueDate: new Date(2024, 11, 10),
    status: "Denied",
    fundAllocation: 2200000
  }
];

export function ContractorMilestonesTable({ milestones, onAddMilestone, onRemoveMilestone }: MilestonesTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const toggleRow = (id: string) => {
    const newExpandedRows = new Set(expandedRows);
    if (expandedRows.has(id)) {
      newExpandedRows.delete(id);
    } else {
      newExpandedRows.add(id);
    }
    setExpandedRows(newExpandedRows);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'milestone requested':
        return 'bg-blue-100 text-blue-800';
      case 'not started':
        return 'bg-gray-100 text-gray-800';
      case 'denied':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleEdit = (milestone: Milestone) => {
    setEditingMilestone({ ...milestone });
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = () => {
    if (editingMilestone) {
      // Here you would typically update the milestone in your backend
      toast.success("Milestone updated successfully");
      setIsEditDialogOpen(false);
      setEditingMilestone(null);
    }
  };

  const handleApprove = (id: string) => {
    toast.success("Milestone approved successfully");
  };

  const handleDeny = (id: string) => {
    toast.error("Milestone denied");
  };

  const handleRequest = (id: string) => {
    toast.success("Milestone requested successfully");
  };

  const handleCancel = (id: string) => {
    toast.error("Milestone request cancelled");
  };

  return (
    <TooltipProvider>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Project Milestones</h3>
          <Button onClick={onAddMilestone} className="highlight-button">
            <Plus className="w-4 h-4 mr-2" />
            Add Milestone
          </Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12"></TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Fund Allocation</TableHead>
              <TableHead className="w-[240px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sampleMilestones.map((milestone) => (
              <Collapsible key={milestone.id} asChild>
                <>
                  <TableRow>
                    <TableCell>
                      <CollapsibleTrigger onClick={() => toggleRow(milestone.id)} className="p-2">
                        {expandedRows.has(milestone.id) ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </CollapsibleTrigger>
                    </TableCell>
                    <TableCell className="font-medium">{milestone.title}</TableCell>
                    <TableCell>{format(new Date(milestone.dueDate), "PPP")}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(milestone.status)}`}>
                        {milestone.status}
                      </span>
                    </TableCell>
                    <TableCell>₹{milestone.fundAllocation.toLocaleString('en-IN')}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRequest(milestone.id)}
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Request Milestone</p>
                          </TooltipContent>
                        </Tooltip>

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleCancel(milestone.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Cancel Request</p>
                          </TooltipContent>
                        </Tooltip>

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(milestone)}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Edit Milestone</p>
                          </TooltipContent>
                        </Tooltip>

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => onRemoveMilestone(milestone.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Delete Milestone</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </TableCell>
                  </TableRow>
                  <CollapsibleContent asChild>
                    <TableRow>
                      <TableCell colSpan={6} className="bg-muted/50">
                        <div className="p-4">
                          <p className="text-sm text-muted-foreground">{milestone.description}</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  </CollapsibleContent>
                </>
              </Collapsible>
            ))}
          </TableBody>
        </Table>

        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Edit Milestone</DialogTitle>
            </DialogHeader>
            {editingMilestone && (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Title</label>
                  <Input
                    value={editingMilestone.title}
                    onChange={(e) =>
                      setEditingMilestone({
                        ...editingMilestone,
                        title: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    value={editingMilestone.description}
                    onChange={(e) =>
                      setEditingMilestone({
                        ...editingMilestone,
                        description: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Due Date</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !editingMilestone.dueDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {editingMilestone.dueDate ? (
                          format(editingMilestone.dueDate, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={editingMilestone.dueDate}
                        onSelect={(date) =>
                          setEditingMilestone({
                            ...editingMilestone,
                            dueDate: date || new Date(),
                          })
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <Select
                    value={editingMilestone.status.toLowerCase()}
                    onValueChange={(value) =>
                      setEditingMilestone({
                        ...editingMilestone,
                        status: value,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="milestone requested">Milestone Requested</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="denied">Denied</SelectItem>
                      <SelectItem value="not started">Not Started</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Fund Allocation (₹)</label>
                  <Input
                    type="number"
                    value={editingMilestone.fundAllocation}
                    onChange={(e) =>
                      setEditingMilestone({
                        ...editingMilestone,
                        fundAllocation: Number(e.target.value),
                      })
                    }
                  />
                </div>

                <div className="flex justify-end gap-2 mt-6">
                  <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleEditSubmit}>Save Changes</Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}
import React, { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { CreateTimesheet, deletedTimesheet, getTimesheet } from "@/redux/slices/subTaskSlice";
import { useParams } from "react-router-dom";
import { Timesheet } from "@/types/timesheet"
import { useAppSelector } from "@/redux/hooks";

type Timesheets = {
  ID: number,
  date: string;
  timesheet_description: string;
  time_spent: number;
  total_time_spent: number;
};

export const TimesheetTable = ({ substakId,getFun }) => {
  const [entries, setEntries] = useState<Timesheet[]>([]);
  
  // Helper function to get today's date in YYYY-MM-DD format
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [newEntry, setNewEntry] = useState<Timesheets>({
    ID: Date.now(),
    date: getTodayDate(), // Set default date to current date in YYYY-MM-DD format
    timesheet_description: "",
    time_spent: 0,
    total_time_spent: 0,
  });

  const permissions = useAppSelector((state) => state.permission?.permissions);
  const canCreateTimesheet = permissions["Timesheet Management"]?.find((permission) => permission?.Permissions.name === "can create timesheet")?.permission;
  const canDeleteTimesheet = permissions["Timesheet Management"]?.find((permission) => permission?.Permissions.name === "can delete timesheet")?.permission;
  const canListTimesheet = permissions["Timesheet Management"]?.find((permission) => permission?.Permissions.name === "can list timesheets")?.permission;

  const timesheets = useAppSelector((state) => state?.subtasks?.timesheet);

  const totalTimeSpent = Array.isArray(timesheets)
    ? timesheets.reduce((total, entry) => total + entry.time_spent, 0)
    : 0;

  const { subtaskId } = useParams<{ subtaskId: string }>();
  const dispatch = useDispatch<AppDispatch>();

  const getTaskDetails = () => {
    dispatch(getTimesheet(substakId)).unwrap();
    getFun()
  };

  useEffect(() => {
    getTaskDetails();
  }, [substakId]);


  const addEntry = async () => {
    if (!newEntry.timesheet_description || newEntry.time_spent <= 0) {
      toast.error("Please fill in all fields correctly");
      return;
    }

    try {
      const timesheetEntry = {
        timesheet: {
          timesheet_description: newEntry.timesheet_description,
          time_spent: newEntry.time_spent,
          date: new Date(newEntry.date).toISOString(),
        },
        subtaskid: Number(subtaskId),
      };

      const result: Timesheet = await dispatch(CreateTimesheet(timesheetEntry)).unwrap();

      toast.success("Timesheet created successfully");
      setNewEntry({
        ID: Date.now(),
        date: getTodayDate(), // Reset to current date after successful addition
        timesheet_description: "",
        time_spent: 0,
        total_time_spent: 0,
      });
      setEntries([...entries, result]);
      getFun();
      setTimeout(() => {
        dispatch(getTimesheet(Number(subtaskId)));
      }, 500);
    } catch (error) {
     //console.log("timesheet error", error);
      toast.error(
        typeof error === "string" ? error : "Failed to create timesheet"
      );
    }
  };

  const removeEntry = async (timesheetid: number) => {
    try {
      const subtaskId = Number(substakId);
      await dispatch(
        deletedTimesheet({ subtaskid: subtaskId, timesheetid })
      ).unwrap();
      await getTaskDetails();
      getFun();
      toast.success("Time entry removed successfully");
    } catch (error) {
      toast.error(
        typeof error === "string" ? error : "Failed to delete time entry"
      );
    }
  };

  return (
    <div className="space-y-4">
      {canCreateTimesheet && (
        <div className="grid md:grid-cols-4 gap-4">
          <Input
            type="date"
            value={newEntry.date}
            onChange={(e) => {
              setNewEntry({ ...newEntry, date: e.target.value });
            }}
          />
          <Input
            placeholder="Description"
            value={newEntry.timesheet_description || ""}
            onChange={(e) => setNewEntry({ ...newEntry, timesheet_description: e.target.value })}
            className="md:col-span-2"
          />
          <div className="flex flex-col md:flex-row gap-2">
            <Input
              type="number"
              min="0"
              step="1"
              placeholder="Days"
              value={newEntry.time_spent || ""}
              onChange={(e) => setNewEntry({ ...newEntry, time_spent: parseFloat(e.target.value) || 0 })}
            />
            <Button className="w-full md:w-14" onClick={addEntry} size="icon">
              <span className="md:hidden">Add new</span><Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Time Spent (Days)</TableHead>
            {canDeleteTimesheet && <TableHead className="w-[100px]">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.isArray(timesheets) &&
            timesheets.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell> {new Date(entry.date).toLocaleDateString()} </TableCell>
                <TableCell>{entry.timesheet_description}</TableCell>
                <TableCell>{entry.time_spent}</TableCell>
                {canDeleteTimesheet && (
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeEntry(entry.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            ))}
        </TableBody>
      </Table>

      <div className="flex justify-end">
        <div className="bg-muted px-4 py-2 rounded-lg">
          <span className="font-medium">Total Time Spent: </span>
          <span>{totalTimeSpent} Days</span>
        </div>
      </div>
    </div>
  );
};
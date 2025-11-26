import ProfileImage from "@/components/ProfileImage";
import ProfileField from "@/components/ProfileField";
import { useDispatch, useSelector } from "react-redux";
import { toggleEditMode } from "@/redux/slices/ProfileSlice";
import { RootState } from "@/redux/store";
import { SidebarProvider } from "./ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import Header from "@/components/Header"

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { isEditing } = useSelector((state: RootState) => state.profile);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header  />
          <main className="container mx-auto py-8">
          <div className="">
      {/* First Section (Unchanged) */}
      <div className="flex justify-between border-b pb-6">
        <div>
          <h1 className="text-4xl font-bold">
            <ProfileField label="Name" field="name" placeholder="Enter full name" />
          </h1>
          <h2 className="text-2xl text-gray-500">
            <ProfileField label="Job Title" field="jobTitle" placeholder="Enter job title" />
          </h2>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <ProfileField label="Work Email" field="workEmail" placeholder="Enter work email" />
            <ProfileField label="Work Mobile" field="workMobile" placeholder="Enter work mobile" />
            <ProfileField label="Manager" field="manager" placeholder="Enter manager name" />
            <ProfileField label="ID No." field="idNo" placeholder="Enter ID number" />
            <ProfileField label="Date of Birth" field="dateOfBirth" type="date" />
            <ProfileField label="Blood Group" field="bloodGroup" placeholder="Enter blood group" />
          </div>
        </div>
        <ProfileImage />
      </div>

      {/* Personal Information Section */}
      <div className="mt-6">
        <h2 className="text-xl font-bold mb-4">Personal Information</h2>

        <h3 className="text-lg font-semibold">Address</h3>
        <div className="grid grid-cols-2 gap-4">
          <ProfileField label="Street" field="street" placeholder="Enter street name" />
          <ProfileField label="City" field="city" placeholder="Enter city" />
          <ProfileField label="District" field="district" placeholder="Enter district" />
          <ProfileField label="State" field="state" placeholder="Enter state" />
          <ProfileField label="Country" field="country" placeholder="Enter country" />
          <ProfileField label="Pincode" field="pincode" placeholder="Enter pincode" />
        </div>

        <div className="grid grid-cols-1 gap-4 mt-4">
          <ProfileField label="Personal Email" field="personalEmail" placeholder="Enter personal email" />
          <ProfileField label="Personal Phone" field="personalPhone" placeholder="Enter personal phone" />
          <ProfileField label="Gender" field="gender" isSelect options={["Male", "Female", "Other"]} />
          <ProfileField label="Marital Status" field="maritalStatus" isSelect options={["Married", "Single"]} />
        </div>
      </div>

      <button onClick={() => dispatch(toggleEditMode())} className="mt-6 highlight-button px-4 py-2 rounded-md">
        {isEditing ? "Save" : "Edit"}
      </button>
    </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ProfilePage;

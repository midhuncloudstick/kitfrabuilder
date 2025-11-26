import { User } from "@/types/user";
import { number } from "zod";

const mockUsers: User[] = [
  {
    ID:1,
    CreatedAt:"20.03.999",
    UpdatedAt: "",
    DeletedAt: null,
    firstname:"john",
    lastname: "smith",
    email: "johnsmith@gmail.com",
    phone_number: "9876543210",
    password:"asdfghjkl;",
    role_id: 2,
    department_id:3,
    region:"kerala",
    is_active: true,
    purpose: "sssa",
    user_type: "internal",
    profile_image: "images/png",
    is_admin_verified: false,
    join_date: "20.03.05",
    employee_id: "idd",
    date_of_birth:"20.03.2004",
    blood_group: "o-ve",
    gender: "male",
    marital_status:"unmarried",
    pin: "679511",
    personal_email: "anjanan@gmail.com",
    personal_phone_number:"9876543120"
  },
  {
    ID:2,
    CreatedAt:"20.03.999",
    UpdatedAt: "",
    DeletedAt: null,
    firstname:"johxccn",
    lastname: "smith",
    email: "johns22mith@gmail.com",
    phone_number: "9876543210",
    password:"asdfghjkl;",
    role_id: 2,
    department_id:3,
    region:"kerala",
    is_active: true,
    purpose: "sssa",
    user_type: "internal",
    profile_image: "images/png",
    is_admin_verified: false,
    join_date: "20.03.05",
    employee_id: "idd",
    date_of_birth:"20.03.2004",
    blood_group: "o-ve",
    gender: "female",
    marital_status:"married",
    pin: "679511",
    personal_email: "anjanan@gmail.com",
    personal_phone_number:"9876543120"
  },
];

const mockDepartments = [
  "Civil Engineering",
  "Architecture",
  "Structural Engineering",
  "MEP Engineering",
  "Project Management",
  "Quality Control",
  "Safety & Compliance"
];

const mockRoles = [
  "Project Engineer",
  "Senior Architect",
  "Structural Engineer",
  "MEP Coordinator",
  "Project Manager",
  "Site Supervisor",
  "Quality Control Engineer",
  "Safety Officer",
  "Construction Manager"
];

const mockDistricts = [
  "North District",
  "South District",
  "East District",
  "West District",
  "Central District"
];
const Regions = ["North Kerala", "South Kerala", "Central Kerala"];

const defaultDemoUser = {
  firstName: "Demo",
  lastName: "User",
  department: "Civil Engineering",
  role: "Project Engineer",
  email: "demo@example.com",
  contactNumber: "9876543210",
  district: "North District",
  Region: "",
  purpose:
    "This user will be responsible for the design aspect of the project, including UI/UX design.",
    userType: "internal" ,
};


import { District, Region } from "../types/district";

export const districts: District[] = [
  { id: 1, name: "Thiruvananthapuram", regionId: null },
  { id: 2, name: "Kollam", regionId: null },
  { id: 3, name: "Pathanamthitta", regionId: null },
  { id: 4, name: "Alappuzha", regionId: null },
  { id: 5, name: "Kottayam", regionId: null },
  { id: 6, name: "Idukki", regionId: null },
  { id: 7, name: "Ernakulam", regionId: null },
  { id: 8, name: "Thrissur", regionId: null },
  { id: 9, name: "Palakkad", regionId: null },
  { id: 10, name: "Malappuram", regionId: null },
  { id: 11, name: "Kozhikode", regionId: null },
  { id: 12, name: "Wayanad", regionId: null },
  { id: 13, name: "Kannur", regionId: null },
  { id: 14, name: "Kasaragod", regionId: null },
];

export const initialRegions: Region[] = [
  { id: 1, name: "North Kerala", districts: [] },
  { id: 2, name: "Central Kerala", districts: [] },
  { id: 3, name: "South Kerala", districts: [] },
];
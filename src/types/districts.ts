import { User } from "./user";

export interface district {
  districtID: number;
  districtName: string;
  district_coordinates: string;
}

  
  export interface Region {
    district_count: number;
    districts: district[];
    regionID?: number;
    regionName: string;
    regionalHead:User;
    regionalHeadId?: number;
  
  }
  
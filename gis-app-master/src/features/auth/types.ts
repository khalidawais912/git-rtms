import type { BaseResponse } from "@/services/types";

export interface UserData {
  id: number;
  userName: string;
  email: string;
}

export interface UserProfile {
  department_Id: number;
  firstName: string;
  lastName: string;
}

export interface LoginData {
  token: string;
  expiration: string;
  role: [string];
  rights: { rightName: string }[];
  userData: UserData;
  userProfile: UserProfile;
}

export type LoginResponse = BaseResponse<LoginData>;

export interface LoginRouteResponse {
  message: string;
  user: UserData;
}

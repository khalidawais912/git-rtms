export interface Department {
  id: number;
  name: string;
  logo: string;
  shortName: string;
  address: string;
  email: string;
  phoneNumber: string;
}

export interface DepartmentRight {
  id: number;
  department_Id: number;
  fieldName: string;
  fieldValue: string;
}

export interface FiledList {
  "1": string;
  "2": string;
  "3": string;
  "4": string;
  "5": string;
}

export interface DataAgainstFiled {
  id: number;
  divisionName: string;
  districtName: string;
  latitude: string;
  longitude: string;
  name: string;
  description: string;
  parentId: number;
  createdAt: string;
  updateAt: string;
  sortId: number;
  status: boolean;
  updatedAt: string;
}

export interface Option {
  value: string;
  label: string;
}

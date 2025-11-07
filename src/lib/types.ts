export const vehicleTypes = ["RTW", "NEF", "NKTW", "KTW"] as const;

export type VehicleType = (typeof vehicleTypes)[number];

export const defectCategories = ["vehicle", "superstructure"] as const;
export type DefectCategory = (typeof defectCategories)[number];

export const defectCategoryLabels: Record<DefectCategory, string> = {
  vehicle: "Fahrzeug",
  superstructure: "Aufbau",
};

export type Defect = {
  id: string;
  description: string;
  isResolved: boolean;
  createdAt: string; // ISO date string
  resolvedAt?: string; // ISO date string
  category: DefectCategory;
};

export type Vehicle = {
  id: string;
  name: string;
  type: VehicleType;
  licensePlate: string;
  tuv: string; // ISO date string
  service: string; // ISO date string
  tires: string; // ISO date string
  defects: Defect[];
};

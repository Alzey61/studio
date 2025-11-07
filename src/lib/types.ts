export const vehicleTypes = ["RTW", "NEF", "NKTW", "KTW"] as const;

export type VehicleType = (typeof vehicleTypes)[number];

export type Defect = {
  id: string;
  description: string;
  isResolved: boolean;
  createdAt: string; // ISO date string
  resolvedAt?: string; // ISO date string
};

export type Vehicle = {
  id: string;
  name: string;
  type: VehicleType;
  tuv: string; // ISO date string
  service: string; // ISO date string
  tires: string; // ISO date string
  defects: Defect[];
};

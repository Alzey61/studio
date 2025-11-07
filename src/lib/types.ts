export const vehicleTypes = ["RTW", "NEF", "NKTW", "KTW"] as const;

export type VehicleType = (typeof vehicleTypes)[number];

export type Vehicle = {
  id: string;
  name: string;
  type: VehicleType;
  tuv: string; // ISO date string
  service: string; // ISO date string
  tires: string; // ISO date string
  defects: string[];
};

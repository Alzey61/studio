


export const vehicleTypes = ["RTW", "NEF", "NKTW", "KTW", "Ersatzfahrzeug", "Sonstiges"] as const;

export type VehicleType = (typeof vehicleTypes)[number];

export const locations = ["Aurich", "Baltrum", "Juist", "Moordorf", "Nesse", "Norden", "Pewsum", "Spetzerfehn"] as const;
export type Location = (typeof locations)[number];

export const defectCategories = ["vehicle", "superstructure"] as const;
export type DefectCategory = (typeof defectCategories)[number];

export const defectCategoryLabels: Record<DefectCategory, string> = {
  vehicle: "Fahrzeug",
  superstructure: "Aufbau",
};

export const defectSeverities = ["erheblich", "nicht-erheblich"] as const;
export type DefectSeverity = (typeof defectSeverities)[number];

export const defectSeverityLabels: Record<DefectSeverity, string> = {
    "erheblich": "Erheblich",
    "nicht-erheblich": "Nicht Erheblich",
};

export type Defect = {
  id: string;
  description: string;
  isResolved: boolean;
  createdAt: string; // ISO date string
  resolvedAt?: string; // ISO date string
  category: DefectCategory;
  severity: DefectSeverity;
};

export type Vehicle = {
  id: string;
  name: string;
  type: VehicleType;
  licensePlate: string;
  location: Location;
  tuv: string; // ISO date string
  service: string; // ISO date string
  tires: string; // ISO date string
  defects: Defect[];
  remarks: string; // Bemerkungen
  updatedAt: string; // ISO date string
  isReplacement?: boolean; // Ist Ersatzfahrzeug
};

export type UserProfile = {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
};

import type { Vehicle } from './types';
import { add } from 'date-fns';

const now = new Date();

export const initialVehicles: Vehicle[] = [
  {
    id: 'rtw-01',
    name: 'RTW-01',
    type: 'RTW',
    tuv: add(now, { days: 180 }).toISOString(),
    service: add(now, { days: 90 }).toISOString(),
    tires: add(now, { days: 25 }).toISOString(),
    defects: ['Radio communication is intermittent'],
  },
  {
    id: 'nef-01',
    name: 'NEF-01',
    type: 'NEF',
    tuv: add(now, { days: 350 }).toISOString(),
    service: add(now, { days: -10 }).toISOString(),
    tires: add(now, { days: 120 }).toISOString(),
    defects: [],
  },
  {
    id: 'ktw-01',
    name: 'KTW-01',
    type: 'KTW',
    tuv: add(now, { days: 20 }).toISOString(),
    service: add(now, { days: 45 }).toISOString(),
    tires: add(now, { days: 300 }).toISOString(),
    defects: ['Side door squeaks loudly', 'AC is weak'],
  },
    {
    id: 'nktw-01',
    name: 'NKTW-01',
    type: 'NKTW',
    tuv: add(now, { days: -5 }).toISOString(),
    service: add(now, { days: 15 }).toISOString(),
    tires: add(now, { days: 80 }).toISOString(),
    defects: [],
  },
];

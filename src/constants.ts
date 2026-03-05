import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const UNIVERSITIES = [
  "University of Nairobi",
  "Kenyatta University",
  "Jomo Kenyatta University of Agriculture and Technology",
  "Strathmore University",
  "United States International University-Africa",
  "Moi University",
  "Egerton University",
];

export const DOC_TYPES = [
  "Exam Paper",
  "CAT",
  "Notes",
  "Marking Scheme",
  "Assignment",
];

export const YEARS = [1, 2, 3, 4, 5, 6];
export const SEMESTERS = [1, 2, 3];

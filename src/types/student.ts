export interface Student {
  rollNumber: number;
  name: string;
  cieMarks: number;
  presentCount: number;
  totalClasses: number;
}

export interface BSTNode {
  student: Student;
  left: BSTNode | null;
  right: BSTNode | null;
}

export type AttendanceStatus = 'NSAR' | 'Condonation' | 'OK';
export type EligibilityStatus = 'Eligible' | 'NSSR' | 'NSAR';

export function getAttendancePercentage(student: Student): number {
  if (student.totalClasses === 0) return 0;
  return (student.presentCount / student.totalClasses) * 100;
}

export function getAttendanceStatus(student: Student): AttendanceStatus {
  const percentage = getAttendancePercentage(student);
  if (percentage < 75) return 'NSAR';
  if (percentage < 85) return 'Condonation';
  return 'OK';
}

export function isNSSR(student: Student): boolean {
  return student.cieMarks < 40;
}

export function isSEEEligible(student: Student): boolean {
  const percentage = getAttendancePercentage(student);
  return student.cieMarks >= 40 && percentage >= 75;
}

export function getEligibilityStatus(student: Student): EligibilityStatus {
  if (isNSSR(student)) return 'NSSR';
  const percentage = getAttendancePercentage(student);
  if (percentage < 75) return 'NSAR';
  return 'Eligible';
}

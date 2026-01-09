import { Student, getAttendancePercentage, getAttendanceStatus, isNSSR, isSEEEligible, getEligibilityStatus } from '@/types/student';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface AttendanceReportProps {
  students: Student[];
}

export function AttendanceReport({ students }: AttendanceReportProps) {
  if (students.length === 0) {
    return (
      <div className="glass-card p-4">
        <h3 className="text-lg font-semibold mb-3 text-foreground">Attendance Report</h3>
        <p className="text-muted-foreground text-sm">
          No students in the system. Add students to view the report.
        </p>
      </div>
    );
  }

  const getStatusBadge = (student: Student) => {
    const status = getEligibilityStatus(student);
    const attendanceStatus = getAttendanceStatus(student);
    
    if (status === 'NSSR') {
      return <Badge className="status-ineligible border">NSSR</Badge>;
    }
    if (status === 'NSAR') {
      return <Badge className="status-ineligible border">NSAR</Badge>;
    }
    if (attendanceStatus === 'Condonation') {
      return <Badge className="status-condonation border">Condonation</Badge>;
    }
    return <Badge className="status-eligible border">Eligible</Badge>;
  };

  const getSEEBadge = (student: Student) => {
    const eligible = isSEEEligible(student);
    return eligible ? (
      <Badge className="status-eligible border">Yes</Badge>
    ) : (
      <Badge className="status-ineligible border">No</Badge>
    );
  };

  return (
    <div className="glass-card p-4">
      <h3 className="text-lg font-semibold mb-3 text-foreground">
        Attendance Report (Sorted by Roll Number - Inorder Traversal)
      </h3>
      
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-border">
              <TableHead className="text-muted-foreground">Roll No</TableHead>
              <TableHead className="text-muted-foreground">Name</TableHead>
              <TableHead className="text-muted-foreground">CIE</TableHead>
              <TableHead className="text-muted-foreground">Present</TableHead>
              <TableHead className="text-muted-foreground">Total</TableHead>
              <TableHead className="text-muted-foreground">Attendance %</TableHead>
              <TableHead className="text-muted-foreground">Status</TableHead>
              <TableHead className="text-muted-foreground">SEE Eligible</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.rollNumber} className="border-border">
                <TableCell className="font-mono font-semibold">{student.rollNumber}</TableCell>
                <TableCell>{student.name}</TableCell>
                <TableCell className={student.cieMarks < 40 ? 'text-destructive' : ''}>
                  {student.cieMarks}
                </TableCell>
                <TableCell>{student.presentCount}</TableCell>
                <TableCell>{student.totalClasses}</TableCell>
                <TableCell className={
                  getAttendancePercentage(student) < 75 ? 'text-destructive' :
                  getAttendancePercentage(student) < 85 ? 'text-warning' : 'text-success'
                }>
                  {getAttendancePercentage(student).toFixed(1)}%
                </TableCell>
                <TableCell>{getStatusBadge(student)}</TableCell>
                <TableCell>{getSEEBadge(student)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      <div className="mt-4 p-3 bg-secondary/50 rounded-lg">
        <h4 className="text-sm font-semibold mb-2 text-foreground">Legend:</h4>
        <div className="flex flex-wrap gap-4 text-xs">
          <div className="flex items-center gap-2">
            <Badge className="status-ineligible border text-xs">NSSR</Badge>
            <span className="text-muted-foreground">CIE &lt; 40</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="status-ineligible border text-xs">NSAR</Badge>
            <span className="text-muted-foreground">Attendance &lt; 75%</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="status-condonation border text-xs">Condonation</Badge>
            <span className="text-muted-foreground">75-85%</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="status-eligible border text-xs">Eligible</Badge>
            <span className="text-muted-foreground">CIE ≥ 40 & Attendance ≥ 75%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

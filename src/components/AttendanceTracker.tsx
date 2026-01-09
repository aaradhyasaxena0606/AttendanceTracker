import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Student } from '@/types/student';
import { BinarySearchTree } from '@/lib/bst';
import { Queue } from '@/lib/queue';
import { StudentForm } from './StudentForm';
import { StudentSearch } from './StudentSearch';
import { QueueVisualization } from './QueueVisualization';
import { AttendanceReport } from './AttendanceReport';
import { PlayCircle, CheckCircle, XCircle, Users } from 'lucide-react';
import { toast } from 'sonner';

interface AttendanceTrackerProps {
  bst: BinarySearchTree;
  onBSTUpdate: () => void;
  onSearchPath: (path: number[], foundRoll: number | null) => void;
  onClearSearch: () => void;
}

export function AttendanceTracker({ bst, onBSTUpdate, onSearchPath, onClearSearch }: AttendanceTrackerProps) {
  const [attendanceQueue] = useState(() => new Queue<number>());
  const [queueItems, setQueueItems] = useState<number[]>([]);
  const [currentRollNumber, setCurrentRollNumber] = useState<number | null>(null);
  const [sessionActive, setSessionActive] = useState(false);
  const [studentsMap, setStudentsMap] = useState<Map<number, Student>>(new Map());

  const students = useMemo(() => bst.inorderTraversal(), [bst]);
  const existingRollNumbers = useMemo(() => students.map(s => s.rollNumber), [students]);

  const updateStudentsMap = () => {
    const map = new Map<number, Student>();
    bst.inorderTraversal().forEach(s => map.set(s.rollNumber, s));
    setStudentsMap(map);
  };

  const handleAddStudent = (student: Student) => {
    bst.insert(student);
    updateStudentsMap();
    onBSTUpdate();
    toast.success(`Added ${student.name} (Roll: ${student.rollNumber}) to BST`);
  };

  const startAttendanceSession = () => {
    if (bst.isEmpty()) {
      toast.error('No students in BST. Add students first.');
      return;
    }

    attendanceQueue.clear();
    
    // Perform inorder traversal and enqueue roll numbers
    const sortedStudents = bst.inorderTraversal();
    sortedStudents.forEach(student => {
      attendanceQueue.enqueue(student.rollNumber);
    });

    // Dequeue first student as current
    const firstRoll = attendanceQueue.dequeue();
    setCurrentRollNumber(firstRoll || null);
    setQueueItems(attendanceQueue.getItems());
    setSessionActive(true);
    updateStudentsMap();

    toast.success('Attendance session started! Queue populated via inorder traversal.');
  };

  const markAttendance = (isPresent: boolean) => {
    if (currentRollNumber === null) return;

    // Update student attendance in BST
    const student = bst.search(currentRollNumber);
    if (student) {
      bst.updateStudent(currentRollNumber, {
        totalClasses: student.totalClasses + 1,
        presentCount: student.presentCount + (isPresent ? 1 : 0),
      });
    }

    // Dequeue next student
    const nextRoll = attendanceQueue.dequeue();
    
    if (nextRoll !== undefined) {
      setCurrentRollNumber(nextRoll);
      setQueueItems(attendanceQueue.getItems());
    } else {
      // Queue is empty, session complete
      setCurrentRollNumber(null);
      setQueueItems([]);
      setSessionActive(false);
      toast.success('Attendance session complete!');
    }

    updateStudentsMap();
    onBSTUpdate();

    const statusText = isPresent ? 'Present' : 'Absent';
    toast.info(`Marked Roll ${currentRollNumber} as ${statusText}`);
  };

  const currentStudent = currentRollNumber !== null ? bst.search(currentRollNumber) : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StudentForm 
          onAddStudent={handleAddStudent} 
          existingRollNumbers={existingRollNumbers}
        />

        <div className="glass-card p-4 space-y-4">
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Attendance Session Control
          </h3>

          {!sessionActive ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Starting a session will perform an inorder traversal of the BST 
                and populate the attendance queue in sorted (ascending) order.
              </p>
              <Button 
                onClick={startAttendanceSession} 
                className="w-full"
                disabled={bst.isEmpty()}
              >
                <PlayCircle className="w-4 h-4 mr-2" />
                Start Attendance Session
              </Button>
              {bst.isEmpty() && (
                <p className="text-xs text-muted-foreground text-center">
                  Add students to the BST first
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {currentStudent && (
                <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Next Student to Mark:</p>
                  <p className="text-xl font-bold text-foreground">
                    Roll {currentStudent.rollNumber}: {currentStudent.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    CIE Marks: {currentStudent.cieMarks}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <Button 
                  onClick={() => markAttendance(true)}
                  className="bg-success hover:bg-success/90 text-success-foreground"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Mark Present
                </Button>
                <Button 
                  onClick={() => markAttendance(false)}
                  variant="destructive"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Mark Absent
                </Button>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                Students remaining in queue: {queueItems.length}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* BST Search - demonstrates O(log n) search using BST property */}
      <StudentSearch 
        bst={bst}
        onSearchPath={onSearchPath}
        onClearSearch={onClearSearch}
      />

      <QueueVisualization 
        queue={queueItems} 
        currentRollNumber={currentRollNumber}
        students={studentsMap}
      />

      <AttendanceReport students={bst.inorderTraversal()} />
    </div>
  );
}

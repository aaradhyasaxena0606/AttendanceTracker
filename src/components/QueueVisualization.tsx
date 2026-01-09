import { Student } from '@/types/student';
import { ArrowRight } from 'lucide-react';

interface QueueVisualizationProps {
  queue: number[];
  currentRollNumber: number | null;
  students: Map<number, Student>;
}

export function QueueVisualization({ queue, currentRollNumber, students }: QueueVisualizationProps) {
  if (queue.length === 0 && currentRollNumber === null) {
    return (
      <div className="glass-card p-4">
        <h3 className="text-lg font-semibold mb-3 text-foreground">Attendance Queue (FIFO)</h3>
        <p className="text-muted-foreground text-sm">
          Start an attendance session to populate the queue via inorder traversal.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card p-4">
      <h3 className="text-lg font-semibold mb-3 text-foreground">Attendance Queue (FIFO)</h3>
      
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <span className="text-xs text-muted-foreground font-mono">FRONT</span>
        <ArrowRight className="w-4 h-4 text-muted-foreground" />
        
        {currentRollNumber !== null && (
          <div className="queue-item queue-item-active animate-pulse-glow flex flex-col items-center min-w-[80px]">
            <span className="font-mono font-semibold">{currentRollNumber}</span>
            <span className="text-xs truncate max-w-[70px]">
              {students.get(currentRollNumber)?.name || ''}
            </span>
            <span className="text-xs text-primary mt-1">CURRENT</span>
          </div>
        )}
        
        {queue.map((rollNumber, index) => (
          <div key={rollNumber} className="queue-item flex flex-col items-center min-w-[80px] animate-slide-in">
            <span className="font-mono font-semibold">{rollNumber}</span>
            <span className="text-xs text-muted-foreground truncate max-w-[70px]">
              {students.get(rollNumber)?.name || ''}
            </span>
          </div>
        ))}
        
        <ArrowRight className="w-4 h-4 text-muted-foreground" />
        <span className="text-xs text-muted-foreground font-mono">REAR</span>
      </div>
      
      <p className="text-xs text-muted-foreground mt-2">
        Queue size: {queue.length + (currentRollNumber !== null ? 1 : 0)} | 
        Generated from BST inorder traversal (ascending order)
      </p>
    </div>
  );
}

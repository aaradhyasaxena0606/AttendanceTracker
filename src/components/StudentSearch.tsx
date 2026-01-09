import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BinarySearchTree } from '@/lib/bst';
import { Student } from '@/types/student';
import { Search, User, XCircle, AlertTriangle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface StudentSearchProps {
  bst: BinarySearchTree;
  onSearchPath: (path: number[], foundRoll: number | null) => void;
  onClearSearch: () => void;
}

/**
 * StudentSearch Component
 * 
 * This component demonstrates BST-based search functionality.
 * 
 * WHY BST ENABLES EFFICIENT SEARCH:
 * --------------------------------
 * In a Binary Search Tree, elements are organized such that:
 *   - All values in the LEFT subtree are LESS than the root
 *   - All values in the RIGHT subtree are GREATER than the root
 * 
 * This property allows us to eliminate half the remaining nodes
 * at each comparison step, resulting in O(log n) average time complexity
 * for search operations (compared to O(n) for linear search in arrays).
 * 
 * SEARCH ALGORITHM:
 * 1. Start at the root node
 * 2. Compare target roll number with current node's roll number
 * 3. If equal → FOUND
 * 4. If target < current → Go LEFT (smaller values are in left subtree)
 * 5. If target > current → Go RIGHT (larger values are in right subtree)
 * 6. Repeat until found or reach a null node (NOT FOUND)
 */
export function StudentSearch({ bst, onSearchPath, onClearSearch }: StudentSearchProps) {
  const [rollNumber, setRollNumber] = useState('');
  const [searchResult, setSearchResult] = useState<Student | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = () => {
    const roll = parseInt(rollNumber, 10);
    
    if (isNaN(roll) || roll <= 0) {
      toast.error('Please enter a valid roll number');
      return;
    }

    if (bst.isEmpty()) {
      toast.error('BST is empty. Add students first.');
      return;
    }

    setIsSearching(true);
    setNotFound(false);
    setSearchResult(null);

    // Get the traversal path using BST property (left < root < right)
    // This demonstrates how BST search works by following comparisons
    const path = bst.getInsertionPath(roll);
    
    // Perform BST search - O(log n) average case
    // The search uses BST property: if target < current, go left; else go right
    const student = bst.search(roll);

    // Animate the search path visualization
    onSearchPath(path, student ? roll : null);

    // Delay showing result to allow path animation
    setTimeout(() => {
      if (student) {
        setSearchResult(student);
        toast.success(`Found student: ${student.name}`);
      } else {
        setNotFound(true);
        toast.error('Student not found in BST');
      }
      setIsSearching(false);
    }, path.length * 300 + 200);
  };

  const handleClear = () => {
    setRollNumber('');
    setSearchResult(null);
    setNotFound(false);
    onClearSearch();
  };

  const getAttendancePercentage = (student: Student) => {
    if (student.totalClasses === 0) return 0;
    return Math.round((student.presentCount / student.totalClasses) * 100);
  };

  const isNSSR = (student: Student) => student.cieMarks < 40;
  const isNSAR = (student: Student) => getAttendancePercentage(student) < 75;
  const isSEEEligible = (student: Student) => !isNSSR(student) && !isNSAR(student);

  return (
    <div className="glass-card p-4 space-y-4">
      <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
        <Search className="w-5 h-5 text-primary" />
        Search Student (BST Search)
      </h3>

      <p className="text-xs text-muted-foreground">
        Search uses BST property: compares roll number at each node and traverses left (smaller) or right (larger) until found.
      </p>

      <div className="flex gap-2">
        <Input
          type="number"
          placeholder="Enter Roll Number"
          value={rollNumber}
          onChange={(e) => setRollNumber(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          className="flex-1"
          min={1}
        />
        <Button 
          onClick={handleSearch} 
          disabled={isSearching || !rollNumber}
          className="shrink-0"
        >
          <Search className="w-4 h-4 mr-2" />
          {isSearching ? 'Searching...' : 'Search Student'}
        </Button>
        {(searchResult || notFound) && (
          <Button variant="outline" onClick={handleClear} className="shrink-0">
            Clear
          </Button>
        )}
      </div>

      {/* Search Result Display */}
      {searchResult && (
        <div className="p-4 rounded-xl bg-success/10 border border-success/30 space-y-3 animate-fade-in">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-success" />
            <span className="font-semibold text-foreground">Student Found</span>
          </div>
          
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-muted-foreground">Roll Number:</span>
              <p className="font-mono font-semibold text-foreground">{searchResult.rollNumber}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Name:</span>
              <p className="font-semibold text-foreground">{searchResult.name}</p>
            </div>
            <div>
              <span className="text-muted-foreground">CIE Marks:</span>
              <p className="font-semibold text-foreground">{searchResult.cieMarks}/50</p>
            </div>
            <div>
              <span className="text-muted-foreground">Attendance:</span>
              <p className="font-semibold text-foreground">{getAttendancePercentage(searchResult)}%</p>
            </div>
            <div className="col-span-2">
              <span className="text-muted-foreground">Classes Attended:</span>
              <p className="text-foreground">{searchResult.presentCount}/{searchResult.totalClasses}</p>
            </div>
          </div>

          {/* Status badges */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
            {isNSSR(searchResult) ? (
              <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-warning/20 text-warning">
                <AlertTriangle className="w-3 h-3" /> NSSR
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-success/20 text-success">
                <CheckCircle className="w-3 h-3" /> CIE OK
              </span>
            )}
            
            {isNSAR(searchResult) ? (
              <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-destructive/20 text-destructive">
                <XCircle className="w-3 h-3" /> NSAR
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-success/20 text-success">
                <CheckCircle className="w-3 h-3" /> Attendance OK
              </span>
            )}

            {isSEEEligible(searchResult) ? (
              <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-primary/20 text-primary font-semibold">
                <CheckCircle className="w-3 h-3" /> SEE Eligible
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-destructive/20 text-destructive font-semibold">
                <XCircle className="w-3 h-3" /> SEE Not Eligible
              </span>
            )}
          </div>
        </div>
      )}

      {/* Not Found Display */}
      {notFound && (
        <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 animate-fade-in">
          <div className="flex items-center gap-2">
            <XCircle className="w-5 h-5 text-destructive" />
            <span className="font-semibold text-foreground">Student not found in BST</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            The roll number {rollNumber} does not exist in the tree. The search traversed the BST path but found no matching node.
          </p>
        </div>
      )}
    </div>
  );
}

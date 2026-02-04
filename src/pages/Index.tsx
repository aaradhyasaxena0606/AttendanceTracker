import { useState, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BinarySearchTree } from '@/lib/bst';
import { AttendanceTracker } from '@/components/AttendanceTracker';
import { TreeVisualization } from '@/components/TreeVisualization';
import { CodeDisplay } from '@/components/CodeDisplay';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ClipboardList, GitBranch, Code, GraduationCap, Users } from 'lucide-react';

const Index = () => {
  const [bst] = useState(() => new BinarySearchTree());
  const [updateTrigger, setUpdateTrigger] = useState(0);
  const [insertionPath, setInsertionPath] = useState<number[]>([]);
  const [currentNode, setCurrentNode] = useState<number | null>(null);
  const [searchPath, setSearchPath] = useState<number[]>([]);
  const [foundNode, setFoundNode] = useState<number | null>(null);

  const handleBSTUpdate = useCallback(() => {
    setUpdateTrigger(prev => prev + 1);
  }, []);

  // BST Search path highlighting
  // When a search is performed, we highlight the traversal path
  // showing how BST property (left < root < right) guides the search
  const handleSearchPath = useCallback((path: number[], foundRoll: number | null) => {
    setSearchPath(path);
    setFoundNode(foundRoll);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchPath([]);
    setFoundNode(null);
  }, []);

  return (
    <div className="min-h-screen bg-background transition-colors duration-300 px-4 py-6 md:px-6 md:py-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Hero Section with integrated controls */}
        <div className="text-center space-y-4 animate-fade-in">
          {/* Top row: icon + theme toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-primary/10">
                <GraduationCap className="w-5 h-5 text-primary" />
              </div>
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                DS Project
              </span>
            </div>
            
            {/* Node count badge + Theme toggle */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary/60 border border-border">
                <Users className="w-3.5 h-3.5 text-primary" />
                <span className="text-xs font-mono font-semibold text-foreground">{bst.getNodeCount()}</span>
                <span className="text-xs text-muted-foreground">students</span>
              </div>
              <ThemeToggle />
            </div>
          </div>
          
          {/* Title */}
          <div className="pt-2">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
              Student Management System
            </h1>
            <p className="text-sm md:text-base text-muted-foreground mt-2 max-w-xl mx-auto">
              Binary Search Tree and Queue implementation with attendance tracking and eligibility management
            </p>
          </div>

          {/* Quick info pills */}
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <span className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
              BST + Queue
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-success/10 text-success border border-success/20">
              SEE: CIE ≥ 40 & Att ≥ 75%
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-warning/10 text-warning border border-warning/20">
              NSSR: CIE &lt; 40
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-destructive/10 text-destructive border border-destructive/20">
              NSAR: Att &lt; 75%
            </span>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="attendance" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-secondary/50 p-1.5 rounded-xl">
            <TabsTrigger 
              value="attendance" 
              className="flex items-center justify-center gap-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm transition-all duration-200"
            >
              <ClipboardList className="w-4 h-4" />
              <span className="hidden sm:inline">Attendance</span>
            </TabsTrigger>
            <TabsTrigger 
              value="tree"
              className="flex items-center justify-center gap-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm transition-all duration-200"
            >
              <GitBranch className="w-4 h-4" />
              <span className="hidden sm:inline">BST View</span>
            </TabsTrigger>
            <TabsTrigger 
              value="code"
              className="flex items-center justify-center gap-2 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm transition-all duration-200"
            >
              <Code className="w-4 h-4" />
              <span className="hidden sm:inline">Source</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="attendance" className="mt-6 animate-fade-in">
            <AttendanceTracker 
              bst={bst} 
              onBSTUpdate={handleBSTUpdate}
              onSearchPath={handleSearchPath}
              onClearSearch={handleClearSearch}
            />
          </TabsContent>

          <TabsContent value="tree" className="mt-6 animate-fade-in">
            <TreeVisualization 
              root={bst.getTreeStructure()}
              insertionPath={insertionPath}
              currentNode={foundNode}
              highlightedNodes={searchPath}
            />
          </TabsContent>

          <TabsContent value="code" className="mt-6 animate-fade-in">
            <CodeDisplay />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;

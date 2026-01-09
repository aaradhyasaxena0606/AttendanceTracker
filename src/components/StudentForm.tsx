import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Student } from '@/types/student';
import { UserPlus } from 'lucide-react';

interface StudentFormProps {
  onAddStudent: (student: Student) => void;
  existingRollNumbers: number[];
}

export function StudentForm({ onAddStudent, existingRollNumbers }: StudentFormProps) {
  const [rollNumber, setRollNumber] = useState('');
  const [name, setName] = useState('');
  const [cieMarks, setCieMarks] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const roll = parseInt(rollNumber);
    const cie = parseInt(cieMarks);

    if (isNaN(roll) || roll <= 0) {
      setError('Please enter a valid roll number');
      return;
    }

    if (existingRollNumbers.includes(roll)) {
      setError('Roll number already exists in the BST');
      return;
    }

    if (!name.trim()) {
      setError('Please enter student name');
      return;
    }

    if (isNaN(cie) || cie < 0 || cie > 100) {
      setError('CIE marks must be between 0 and 100');
      return;
    }

    const student: Student = {
      rollNumber: roll,
      name: name.trim(),
      cieMarks: cie,
      presentCount: 0,
      totalClasses: 0,
    };

    onAddStudent(student);
    setRollNumber('');
    setName('');
    setCieMarks('');
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card p-4 space-y-4">
      <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
        <UserPlus className="w-5 h-5 text-primary" />
        Add Student to BST
      </h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="rollNumber">Roll Number (BST Key)</Label>
          <Input
            id="rollNumber"
            type="number"
            value={rollNumber}
            onChange={(e) => setRollNumber(e.target.value)}
            placeholder="e.g., 101"
            className="bg-secondary border-border"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Student Name"
            className="bg-secondary border-border"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="cieMarks">CIE Marks (0-100)</Label>
          <Input
            id="cieMarks"
            type="number"
            value={cieMarks}
            onChange={(e) => setCieMarks(e.target.value)}
            placeholder="e.g., 45"
            className="bg-secondary border-border"
          />
        </div>
      </div>

      {error && (
        <p className="text-destructive text-sm">{error}</p>
      )}

      <Button type="submit" className="w-full">
        <UserPlus className="w-4 h-4 mr-2" />
        Insert into BST
      </Button>
    </form>
  );
}

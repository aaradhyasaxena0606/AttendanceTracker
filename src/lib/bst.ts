import { Student, BSTNode } from '@/types/student';

export class BinarySearchTree {
  root: BSTNode | null = null;

  insert(student: Student): void {
    const newNode: BSTNode = { student, left: null, right: null };
    
    if (this.root === null) {
      this.root = newNode;
      return;
    }

    this.insertNode(this.root, newNode);
  }

  private insertNode(node: BSTNode, newNode: BSTNode): void {
    if (newNode.student.rollNumber < node.student.rollNumber) {
      if (node.left === null) {
        node.left = newNode;
      } else {
        this.insertNode(node.left, newNode);
      }
    } else {
      if (node.right === null) {
        node.right = newNode;
      } else {
        this.insertNode(node.right, newNode);
      }
    }
  }

  search(rollNumber: number): Student | null {
    return this.searchNode(this.root, rollNumber);
  }

  private searchNode(node: BSTNode | null, rollNumber: number): Student | null {
    if (node === null) return null;
    
    if (rollNumber === node.student.rollNumber) {
      return node.student;
    }
    
    if (rollNumber < node.student.rollNumber) {
      return this.searchNode(node.left, rollNumber);
    }
    
    return this.searchNode(node.right, rollNumber);
  }

  inorderTraversal(): Student[] {
    const result: Student[] = [];
    this.inorderNode(this.root, result);
    return result;
  }

  private inorderNode(node: BSTNode | null, result: Student[]): void {
    if (node !== null) {
      this.inorderNode(node.left, result);
      result.push(node.student);
      this.inorderNode(node.right, result);
    }
  }

  getInsertionPath(rollNumber: number): number[] {
    const path: number[] = [];
    let current = this.root;
    
    while (current !== null) {
      path.push(current.student.rollNumber);
      if (rollNumber < current.student.rollNumber) {
        current = current.left;
      } else if (rollNumber > current.student.rollNumber) {
        current = current.right;
      } else {
        break;
      }
    }
    
    return path;
  }

  updateStudent(rollNumber: number, updates: Partial<Student>): boolean {
    const node = this.findNode(this.root, rollNumber);
    if (node) {
      Object.assign(node.student, updates);
      return true;
    }
    return false;
  }

  private findNode(node: BSTNode | null, rollNumber: number): BSTNode | null {
    if (node === null) return null;
    
    if (rollNumber === node.student.rollNumber) {
      return node;
    }
    
    if (rollNumber < node.student.rollNumber) {
      return this.findNode(node.left, rollNumber);
    }
    
    return this.findNode(node.right, rollNumber);
  }

  getTreeStructure(): BSTNode | null {
    return this.root;
  }

  isEmpty(): boolean {
    return this.root === null;
  }

  getNodeCount(): number {
    return this.countNodes(this.root);
  }

  private countNodes(node: BSTNode | null): number {
    if (node === null) return 0;
    return 1 + this.countNodes(node.left) + this.countNodes(node.right);
  }
}

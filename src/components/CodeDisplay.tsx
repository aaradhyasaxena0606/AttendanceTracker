import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Copy, Check, FileCode2 } from 'lucide-react';

const cCode = `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_QUEUE_SIZE 100
#define MAX_NAME_LEN 50

typedef struct Student {
    int rollNumber;
    char name[MAX_NAME_LEN];
    int cieMarks;
    int presentCount;
    int totalClasses;
} Student;

typedef struct BSTNode {
    Student student;
    struct BSTNode* left;
    struct BSTNode* right;
} BSTNode;

typedef struct Queue {
    int items[MAX_QUEUE_SIZE];
    int front;
    int rear;
} Queue;

void initQueue(Queue* q) {
    q->front = 0;
    q->rear = -1;
}

int isQueueEmpty(Queue* q) {
    return q->front > q->rear;
}

int isQueueFull(Queue* q) {
    return q->rear >= MAX_QUEUE_SIZE - 1;
}

void enqueue(Queue* q, int rollNumber) {
    if (isQueueFull(q)) {
        printf("Queue Overflow!\\n");
        return;
    }
    q->rear++;
    q->items[q->rear] = rollNumber;
}

int dequeue(Queue* q) {
    if (isQueueEmpty(q)) {
        printf("Queue Underflow!\\n");
        return -1;
    }
    int item = q->items[q->front];
    q->front++;
    return item;
}

int peek(Queue* q) {
    if (isQueueEmpty(q)) {
        return -1;
    }
    return q->items[q->front];
}

int queueSize(Queue* q) {
    if (isQueueEmpty(q)) return 0;
    return q->rear - q->front + 1;
}

BSTNode* createNode(Student student) {
    BSTNode* newNode = (BSTNode*)malloc(sizeof(BSTNode));
    if (newNode == NULL) {
        printf("Memory allocation failed!\\n");
        return NULL;
    }
    newNode->student = student;
    newNode->left = NULL;
    newNode->right = NULL;
    return newNode;
}

BSTNode* insertBST(BSTNode* root, Student student) {
    if (root == NULL) {
        return createNode(student);
    }
    
    if (student.rollNumber < root->student.rollNumber) {
        root->left = insertBST(root->left, student);
    } else if (student.rollNumber > root->student.rollNumber) {
        root->right = insertBST(root->right, student);
    }
    
    return root;
}

BSTNode* searchBST(BSTNode* root, int rollNumber) {
    if (root == NULL || root->student.rollNumber == rollNumber) {
        return root;
    }
    
    if (rollNumber < root->student.rollNumber) {
        return searchBST(root->left, rollNumber);
    }
    return searchBST(root->right, rollNumber);
}

void inorderTraversal(BSTNode* root) {
    if (root != NULL) {
        inorderTraversal(root->left);
        printf("Roll: %d, Name: %s\\n", 
               root->student.rollNumber, 
               root->student.name);
        inorderTraversal(root->right);
    }
}

void inorderToQueue(BSTNode* root, Queue* q) {
    if (root != NULL) {
        inorderToQueue(root->left, q);
        enqueue(q, root->student.rollNumber);
        inorderToQueue(root->right, q);
    }
}

void markAttendance(BSTNode* root, int rollNumber, int isPresent) {
    BSTNode* node = searchBST(root, rollNumber);
    if (node != NULL) {
        node->student.totalClasses++;
        if (isPresent) {
            node->student.presentCount++;
        }
        printf("Marked %s for Roll %d\\n", 
               isPresent ? "PRESENT" : "ABSENT", 
               rollNumber);
    }
}

void processAttendanceSession(BSTNode* root, Queue* q) {
    printf("\\n--- Populating Queue via Inorder Traversal ---\\n");
    inorderToQueue(root, q);
    printf("Queue populated with %d students (sorted order)\\n\\n", 
           queueSize(q));
    
    printf("--- Processing Attendance (FIFO Order) ---\\n");
    while (!isQueueEmpty(q)) {
        int currentRoll = peek(q);
        printf("Current student: Roll %d\\n", currentRoll);
        
        int isPresent = rand() % 2;
        markAttendance(root, currentRoll, isPresent);
        
        dequeue(q);
    }
}

float getAttendancePercentage(Student* s) {
    if (s->totalClasses == 0) return 0.0;
    return ((float)s->presentCount / s->totalClasses) * 100;
}

int isNSSR(Student* s) {
    return s->cieMarks < 40;
}

int isNSAR(Student* s) {
    return getAttendancePercentage(s) < 75.0;
}

int isSEEEligible(Student* s) {
    return !isNSSR(s) && !isNSAR(s);
}

void printReport(BSTNode* root) {
    if (root != NULL) {
        printReport(root->left);
        
        Student* s = &(root->student);
        float att = getAttendancePercentage(s);
        
        printf("Roll: %d | Name: %-15s | CIE: %3d | Att: %5.1f%% | ",
               s->rollNumber, s->name, s->cieMarks, att);
        
        if (isNSSR(s)) printf("NSSR ");
        if (isNSAR(s)) printf("NSAR ");
        else if (att < 85) printf("Condonation ");
        else printf("OK ");
        
        printf("| SEE: %s\\n", isSEEEligible(s) ? "Yes" : "No");
        
        printReport(root->right);
    }
}

int main() {
    BSTNode* root = NULL;
    Queue attendanceQueue;
    initQueue(&attendanceQueue);
    
    Student s1 = {105, "Alice", 45, 0, 0};
    Student s2 = {102, "Bob", 35, 0, 0};
    Student s3 = {108, "Charlie", 55, 0, 0};
    Student s4 = {101, "David", 42, 0, 0};
    Student s5 = {106, "Eve", 38, 0, 0};
    
    printf("--- Inserting Students into BST ---\\n");
    root = insertBST(root, s1);
    root = insertBST(root, s2);
    root = insertBST(root, s3);
    root = insertBST(root, s4);
    root = insertBST(root, s5);
    
    printf("\\n--- Inorder Traversal (Sorted by Roll) ---\\n");
    inorderTraversal(root);
    
    processAttendanceSession(root, &attendanceQueue);
    
    printf("\\n--- Attendance Report ---\\n");
    printReport(root);
    
    return 0;
}`;

export function CodeDisplay() {
  const [copied, setCopied] = useState(false);

  const codeLines = cCode.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-foreground">
          Complete C Source Code
        </h2>
        <p className="text-sm text-muted-foreground">
          Binary Search Tree based Attendance Management System using Queue
        </p>
      </div>

      <div className="flex-1 flex flex-col rounded-xl overflow-hidden border border-border shadow-lg bg-[hsl(220,20%,8%)]">
        <div className="flex items-center justify-between px-4 py-2 bg-[hsl(220,18%,12%)] border-b border-border">
          <div className="flex items-center gap-2">
            <FileCode2 className="w-4 h-4 text-primary" />
            <span className="text-sm font-mono text-foreground">
              student_management.c
            </span>
            <span className="text-xs px-2 py-0.5 rounded bg-secondary text-muted-foreground">
              C
            </span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="h-7 px-3 text-xs gap-1.5 text-muted-foreground hover:text-foreground hover:bg-secondary"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-success" />
                <span className="text-success">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy All</span>
              </>
            )}
          </Button>
        </div>

        <div className="flex-1 overflow-auto max-h-[600px]">
          <div className="flex min-w-max">
            <div className="sticky left-0 flex-shrink-0 py-4 pr-2 text-right select-none bg-[hsl(220,20%,8%)] border-r border-border/50">
              {codeLines.map((_, index) => (
                <div
                  key={index}
                  className="px-3 text-xs font-mono leading-6 text-muted-foreground/50"
                >
                  {index + 1}
                </div>
              ))}
            </div>

            <pre className="flex-1 py-4 px-4 text-sm font-mono leading-6 text-foreground">
              <code>
                {codeLines.map((line, index) => (
                  <div key={index} className="whitespace-pre">
                    {line || ' '}
                  </div>
                ))}
              </code>
            </pre>
          </div>
        </div>

        <div className="flex items-center justify-between px-4 py-1.5 bg-[hsl(220,18%,12%)] border-t border-border text-xs text-muted-foreground">
          <span>{codeLines.length} lines</span>
          <span>UTF-8 • Read Only</span>
        </div>
      </div>
    </div>
  );
}

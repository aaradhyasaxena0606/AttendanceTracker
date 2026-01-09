export class Queue<T> {
  private items: T[] = [];
  private front: number = 0;
  private rear: number = -1;

  enqueue(item: T): void {
    this.rear++;
    this.items[this.rear] = item;
  }

  dequeue(): T | undefined {
    if (this.isEmpty()) {
      return undefined;
    }
    const item = this.items[this.front];
    this.front++;
    return item;
  }

  peek(): T | undefined {
    if (this.isEmpty()) {
      return undefined;
    }
    return this.items[this.front];
  }

  isEmpty(): boolean {
    return this.front > this.rear;
  }

  size(): number {
    if (this.isEmpty()) return 0;
    return this.rear - this.front + 1;
  }

  getItems(): T[] {
    if (this.isEmpty()) return [];
    return this.items.slice(this.front, this.rear + 1);
  }

  clear(): void {
    this.items = [];
    this.front = 0;
    this.rear = -1;
  }
}

/**
 * A tiny mutex/semaphore. LibreOffice serializes internally — running
 * multiple conversions concurrently causes profile lock contention, so all
 * soffice jobs go through a single permit queue.
 */
export class Semaphore {
  private queue: (() => void)[] = [];
  private active = 0;

  constructor(private readonly permits = 1) {}

  async acquire(): Promise<() => void> {
    if (this.active < this.permits) {
      this.active++;
      return this.release;
    }
    await new Promise<void>((resolve) => this.queue.push(resolve));
    this.active++;
    return this.release;
  }

  private release = () => {
    this.active--;
    const next = this.queue.shift();
    if (next) next();
  };
}

export const libreOfficeQueue = new Semaphore(1);

import { Pair } from '@/types';

class PairsStore {
  private pairs: Map<string, Pair> = new Map();

  add(pair: Pair): void {
    this.pairs.set(pair.id, pair);
  }

  getAll(): Pair[] {
    return Array.from(this.pairs.values());
  }

  getById(id: string): Pair | undefined {
    return this.pairs.get(id);
  }

  update(id: string, pair: Pair): void {
    if (this.pairs.has(id)) {
      this.pairs.set(id, pair);
    }
  }

  delete(id: string): void {
    this.pairs.delete(id);
  }

  clear(): void {
    this.pairs.clear();
  }
}

export const pairsStore = new PairsStore();

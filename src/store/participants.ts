import { Participant } from '@/types';

class ParticipantsStore {
  private participants: Map<string, Participant> = new Map();

  add(participant: Participant): void {
    this.participants.set(participant.id, participant);
  }

  getAll(): Participant[] {
    return Array.from(this.participants.values());
  }

  getById(id: string): Participant | undefined {
    return this.participants.get(id);
  }

  update(id: string, participant: Participant): void {
    if (this.participants.has(id)) {
      this.participants.set(id, participant);
    }
  }

  delete(id: string): void {
    this.participants.delete(id);
  }

  clear(): void {
    this.participants.clear();
  }
}

export const participantsStore = new ParticipantsStore();

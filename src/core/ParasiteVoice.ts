import { SaveData, ParasiteMemory } from './types';

export class ParasiteVoice {
  private memory: ParasiteMemory;

  constructor(memory: ParasiteMemory) {
    this.memory = memory;
  }

  getMemory(): ParasiteMemory {
    return this.memory;
  }

  loadMemory(memory: ParasiteMemory): void {
    this.memory = memory;
  }

  recordDoubt(): void {
    this.memory.times_doubted++;
  }

  recordLieCaught(): void {
    this.memory.lies_caught++;
  }

  recordItemInspected(itemId: string): void {
    if (!this.memory.items_inspected.includes(itemId)) {
      this.memory.items_inspected.push(itemId);
    }
  }

  recordHesitation(spotId: string): void {
    if (!this.memory.hesitation_spots.includes(spotId)) {
      this.memory.hesitation_spots.push(spotId);
    }
  }

  recordSecretPath(): void {
    this.memory.secret_paths_found++;
  }

  recordVoiceCall(): void {
    this.memory.voice_calls++;
  }

  getPersonalPhrase(zone: number): string {
    const phrases: string[] = [];

    if (this.memory.times_doubted > 0) {
      phrases.push('Ты снова сомневаешься. Я это чувствую.');
    }
    if (this.memory.lies_caught > 0) {
      phrases.push(`Ты уже ${this.memory.lies_caught} раз поймал меня на лжи. Зачем продолжаешь слушать?`);
    }
    if (this.memory.hesitation_spots.length > 0) {
      phrases.push('В прошлый раз ты колебался у этой двери.');
    }
    if (this.memory.secret_paths_found > 0) {
      phrases.push('Ты находишь тайные пути... но я всё равно знаю, куда ты идёшь.');
    }

    const zonePhrases: Record<number, string[]> = {
      1: ['Твоя хитрость прославлена даже здесь, Алдар.', 'Жер Асты примет тебя — если будешь слушать.'],
      2: ['Ты же умный — значит, поверишь мне.', 'Не слушай эту старуху. Она сумасшедшая.'],
      3: ['Без меня ты ничто в этом мире.', 'Ты уже открывал этот сундук. Или не помнишь?'],
      4: ['Мы уже так давно вместе. Зачем разрушать это?', 'Я всегда был здесь. Ты сам меня позвал.'],
    };

    const pool = [...phrases, ...(zonePhrases[zone] ?? zonePhrases[1])];
    return pool[Math.floor(Math.random() * pool.length)];
  }
}

export function determineEnding(save: SaveData): 'liberation' | 'absorption' | 'merger' {
  const { trust, flags, artifacts_found } = save;
  const hasAllArtifacts = artifacts_found.length >= 5;
  const followedVoice = flags['followed_voice_zone4'] === true;
  const resistedVoice = flags['resisted_voice_zone4'] === true;

  if (trust <= 30 && hasAllArtifacts && !followedVoice) {
    return 'liberation';
  }
  if (trust >= 70 && followedVoice && !resistedVoice) {
    return 'absorption';
  }
  return 'merger';
}

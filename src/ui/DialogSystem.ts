import type { DialogueData, DialogueOption } from '../core/types';
import { gameManager } from '../core/GameManager';
import { EventBus, Events } from '../core/EventBus';
import dialogues from '../data/dialogues/all.json';

export class DialogSystem {
  private overlay: HTMLElement | null;
  private content: HTMLElement | null;
  private resolveCallback: ((value: string | null) => void) | null = null;

  constructor() {
    this.overlay = document.getElementById('modal-overlay');
    this.content = document.getElementById('modal-content');
  }

  play(id: string): Promise<string | null> {
    const dialogue = (dialogues as DialogueData[]).find((d) => d.id === id);
    if (!dialogue) {
      console.warn(`DialogSystem: dialogue ${id} not found`);
      return Promise.resolve(null);
    }
    return this.showDialogue(dialogue);
  }

  showDialogue(dialogue: DialogueData): Promise<string | null> {
    return new Promise((resolve) => {
      this.resolveCallback = resolve;
      EventBus.emit(Events.DIALOGUE_START, dialogue.id);

      const gm = gameManager;
      const showLie = gm.corruption.shouldShowLie(!!dialogue.is_lie, gm.trust.getTrust());
      const text = showLie && dialogue.text_corrupted ? dialogue.text_corrupted : dialogue.text_real;

      if (showLie && dialogue.is_lie) {
        gm.voice.recordLieCaught();
      }

      const speakerNames: Record<string, string> = {
        un: 'Үн (Голос)',
        aldar: 'Алдар Көсе',
        mystan: 'Мыстан Кемпір',
        soul: 'Тень заблудшего',
        erlik: 'Эрлик',
      };

      let html = `<div class="dialogue-speaker">${speakerNames[dialogue.speaker] ?? dialogue.speaker}</div>`;
      html += `<p>${text}</p>`;

      if (dialogue.options && dialogue.options.length > 0) {
        html += '<div class="dialogue-options">';
        dialogue.options.forEach((opt, i) => {
          html += `<button class="dialogue-option" data-idx="${i}">${opt.text}</button>`;
        });
        html += '</div>';
      } else {
        html += '<button class="dialogue-option" data-idx="-1">Продолжить</button>';
      }

      if (this.content) this.content.innerHTML = html;
      this.overlay?.classList.remove('hidden');

      this.content?.querySelectorAll('.dialogue-option').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const idx = parseInt((e.target as HTMLElement).dataset.idx ?? '-1');
          this.handleChoice(dialogue, idx);
        });
      });
    });
  }

  private handleChoice(dialogue: DialogueData, idx: number): void {
    const gm = gameManager;

    if (idx >= 0 && dialogue.options) {
      const opt = dialogue.options[idx];
      if (opt.trust_change) gm.trust.modify(opt.trust_change);
      if (opt.flag) gm.setFlag(opt.flag);
      if (opt.text.includes('Проверю') || opt.text.includes('Сомневаюсь')) {
        gm.voice.recordDoubt();
      }
      if (opt.text.includes('Сделаю вид')) {
        gm.setFlag('feigned_obedience', true);
      }
      if (opt.next) {
        this.close();
        this.play(opt.next);
        return;
      }
    } else if (dialogue.trust_change) {
      gm.trust.modify(dialogue.trust_change);
    }

    gm.addJournalEntry(`[${dialogue.speaker}] ${dialogue.text_real}`);
    this.close();
    this.resolveCallback?.(dialogue.id);
    this.resolveCallback = null;
    EventBus.emit(Events.DIALOGUE_END, dialogue.id);
  }

  close(): void {
    this.overlay?.classList.add('hidden');
    if (this.content) this.content.innerHTML = '';
  }

  isOpen(): boolean {
    return !this.overlay?.classList.contains('hidden');
  }
}

export const dialogSystem = new DialogSystem();

import { Component, ElementRef, QueryList, ViewChildren, inject } from '@angular/core';
import { Router } from '@angular/router';
import { DesignSessionStore } from '../../core/session/design-session.store';
import { DesignMode } from '../../core/session/types';

export const DESIGN_MODE_COPY = {
  'page.title': 'How do you want to start?',
  'page.subtitle': 'Pick the path that sounds like you. Both lead to a routine you can actually run.',
  'mode.create.title': 'Start something new',
  'mode.create.description':
    'Build a routine from scratch. We’ll start with the outcome you want, then design the loop and put it on a schedule.',
  'mode.improve.title': 'Improve what I do now',
  'mode.improve.description':
    'Work on a pattern I already have. We’ll find what’s getting in the way, confirm it with you, then redesign the loop.',
  'path.label': 'What happens next',
  'mode.create.path.1': 'Outcome',
  'mode.create.path.2': 'Designed loop',
  'mode.create.path.3': 'Schedule',
  'mode.improve.path.1': 'As-Is',
  'mode.improve.path.2': 'Bottleneck',
  'mode.improve.path.3': 'Confirm',
  'mode.improve.path.4': 'Redesign',
  'footer.back': 'Back',
  'footer.continue': 'Continue',
  'footer.chooseHint': 'Choose a path to continue'
} as const;

interface ModeOption {
  value: DesignMode;
  id: string;
  titleId: string;
  title: string;
  description: string;
  steps: readonly string[];
}

@Component({
  selector: 'app-design-mode-page',
  standalone: true,
  templateUrl: './design-mode.page.html',
  styleUrl: './design-mode.page.css'
})
export class DesignModePage {
  private readonly store = inject(DesignSessionStore);
  private readonly router = inject(Router);

  @ViewChildren('modeCard') private modeCards!: QueryList<ElementRef<HTMLElement>>;

  readonly copy = DESIGN_MODE_COPY;
  readonly designMode = this.store.designMode;

  readonly modeOptions: readonly ModeOption[] = [
    {
      value: 'CREATE',
      id: 'mode-create',
      titleId: 'mode-create-title',
      title: DESIGN_MODE_COPY['mode.create.title'],
      description: DESIGN_MODE_COPY['mode.create.description'],
      steps: [
        DESIGN_MODE_COPY['mode.create.path.1'],
        DESIGN_MODE_COPY['mode.create.path.2'],
        DESIGN_MODE_COPY['mode.create.path.3']
      ]
    },
    {
      value: 'IMPROVE',
      id: 'mode-improve',
      titleId: 'mode-improve-title',
      title: DESIGN_MODE_COPY['mode.improve.title'],
      description: DESIGN_MODE_COPY['mode.improve.description'],
      steps: [
        DESIGN_MODE_COPY['mode.improve.path.1'],
        DESIGN_MODE_COPY['mode.improve.path.2'],
        DESIGN_MODE_COPY['mode.improve.path.3'],
        DESIGN_MODE_COPY['mode.improve.path.4']
      ]
    }
  ];

  isSelected(value: DesignMode): boolean {
    return this.designMode() === value;
  }

  tabIndex(value: DesignMode, index: number): '0' | '-1' {
    const selected = this.designMode();
    const focusable = selected == null ? index === 0 : selected === value;
    return focusable ? '0' : '-1';
  }

  selectMode(value: DesignMode): void {
    this.store.setDesignMode(value);
  }

  onCardKeydown(event: KeyboardEvent, index: number): void {
    const key = event.key;
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      this.selectMode(this.modeOptions[index].value);
      return;
    }

    const forward = key === 'ArrowRight' || key === 'ArrowDown';
    const backward = key === 'ArrowLeft' || key === 'ArrowUp';
    if (!forward && !backward) {
      return;
    }

    event.preventDefault();
    const count = this.modeOptions.length;
    const nextIndex = forward ? (index + 1) % count : (index - 1 + count) % count;
    this.selectMode(this.modeOptions[nextIndex].value);
    this.modeCards.get(nextIndex)?.nativeElement.focus();
  }

  onBack(): void {
    void this.router.navigate(['/design/intake']);
  }

  onContinue(): void {
    const mode = this.designMode();
    if (mode == null) {
      return;
    }
    void this.router.navigate([mode === 'CREATE' ? '/design/outcome' : '/design/as-is']);
  }
}

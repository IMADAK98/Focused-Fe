import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { DesignSessionStore } from '../../core/session/design-session.store';

interface Step {
  id: string;
  label: string;
  routes: string[];
}

@Component({
  selector: 'app-design-shell',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './design-shell.component.html',
  styleUrl: './design-shell.component.css'
})
export class DesignShellComponent implements OnInit {
  private readonly store = inject(DesignSessionStore);
  readonly error = this.store.error;

  // ponytail: locked v2 chrome is Exercise → Intake → Mode → Outcome → Loop →
  // Schedule → Run. As-Is and Calibration still light Loop, and To-Be lights
  // Schedule, so the indicator keeps moving. Upgrade: give those screens their
  // own steps when they replace this flow.
  steps: Step[] = [
    { id: 'focus-area', label: 'Exercise', routes: ['/design/focus-area'] },
    { id: 'intake', label: 'Intake', routes: ['/design/intake'] },
    { id: 'mode', label: 'Mode', routes: ['/design/mode'] },
    { id: 'outcome', label: 'Outcome', routes: ['/design/outcome'] },
    { id: 'loop', label: 'Loop', routes: ['/design/loop', '/design/as-is', '/design/calibration'] },
    { id: 'schedule', label: 'Schedule', routes: ['/design/schedule', '/design/to-be'] },
    { id: 'run', label: 'Run', routes: ['/design/daily-run'] }
  ];

  constructor(private router: Router) {}

  ngOnInit(): void {
    void this.store.bootstrap();
  }

  currentIndex(): number {
    const url = this.router.url;
    return this.steps.findIndex(step => step.routes.some(route => url.includes(route)));
  }

  isComplete(index: number): boolean {
    return index < this.currentIndex();
  }

  isActive(index: number): boolean {
    return index === this.currentIndex();
  }

  stepAriaLabel(index: number): string {
    const label = this.steps[index].label;
    if (this.isActive(index)) {
      return `${label}, current step`;
    }
    if (this.isComplete(index)) {
      return `${label}, completed`;
    }
    return label;
  }
}

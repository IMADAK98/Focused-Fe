import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { DesignModePage } from './design-mode.page';
import { DesignSessionStore } from '../../core/session/design-session.store';

describe('DesignModePage', () => {
  let fixture: ComponentFixture<DesignModePage>;
  let store: DesignSessionStore;
  let navigate: jasmine.Spy;

  beforeEach(async () => {
    navigate = jasmine.createSpy('navigate');
    await TestBed.configureTestingModule({
      imports: [DesignModePage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Router, useValue: { navigate } }
      ]
    }).compileComponents();

    store = TestBed.inject(DesignSessionStore);
    fixture = TestBed.createComponent(DesignModePage);
    fixture.detectChanges();
  });

  function continueButton(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('#btn-continue');
  }

  function card(id: string): HTMLElement {
    return fixture.nativeElement.querySelector(`#${id}`);
  }

  it('starts with no selection and a disabled Continue', () => {
    const text = fixture.nativeElement.textContent as string;

    expect(store.designMode()).toBeNull();
    expect(card('mode-create').getAttribute('aria-checked')).toBe('false');
    expect(card('mode-improve').getAttribute('aria-checked')).toBe('false');
    expect(card('mode-create').getAttribute('tabindex')).toBe('0');
    expect(card('mode-improve').getAttribute('tabindex')).toBe('-1');
    expect(continueButton().getAttribute('aria-disabled')).toBe('true');
    expect(continueButton().hasAttribute('disabled')).toBeFalse();
    expect(continueButton().getAttribute('aria-describedby')).toBe('continue-hint');
    expect((fixture.nativeElement.querySelector('#continue-hint') as HTMLElement).hidden).toBeFalse();

    expect(text).toContain('Start something new');
    expect(text).toContain('Build a routine from scratch');
    expect(text).toContain('Improve what I do now');
    expect(text).toContain('Work on a pattern I already have');
    expect(text.toLowerCase()).not.toContain('exercise');
    expect(text.toLowerCase()).not.toContain('work out');

    continueButton().click();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('continues from Create to Outcome and persists CREATE', () => {
    const create = card('mode-create');
    create.click();
    fixture.detectChanges();
    create.click();
    fixture.detectChanges();

    expect(store.designMode()).toBe('CREATE');
    expect(create.getAttribute('aria-checked')).toBe('true');
    expect(card('mode-improve').getAttribute('aria-checked')).toBe('false');
    expect(continueButton().getAttribute('aria-disabled')).toBe('false');
    expect(continueButton().getAttribute('aria-describedby')).toBeNull();
    expect((fixture.nativeElement.querySelector('#continue-hint') as HTMLElement).hidden).toBeTrue();

    continueButton().click();
    expect(navigate).toHaveBeenCalledOnceWith(['/design/outcome']);
  });

  it('continues from Improve to As-Is and persists IMPROVE', () => {
    card('mode-improve').click();
    fixture.detectChanges();

    expect(store.designMode()).toBe('IMPROVE');
    expect(card('mode-improve').getAttribute('aria-checked')).toBe('true');
    expect(continueButton().getAttribute('aria-disabled')).toBe('false');

    continueButton().click();
    expect(navigate).toHaveBeenCalledOnceWith(['/design/as-is']);
  });

  it('restores a persisted mode instead of clearing it', () => {
    store.setDesignMode('CREATE');
    fixture.detectChanges();

    expect(card('mode-create').getAttribute('aria-checked')).toBe('true');
    expect(card('mode-improve').getAttribute('aria-checked')).toBe('false');
    expect(card('mode-create').getAttribute('tabindex')).toBe('0');
    expect(card('mode-improve').getAttribute('tabindex')).toBe('-1');
    expect(continueButton().getAttribute('aria-disabled')).toBe('false');
    expect(store.designMode()).toBe('CREATE');
  });
});

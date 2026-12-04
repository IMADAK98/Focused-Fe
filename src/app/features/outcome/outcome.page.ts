import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FooterCTAComponent } from '../../shared/ui/footer-cta.component';

@Component({
  selector: 'app-outcome-page',
  standalone: true,
  imports: [FooterCTAComponent],
  templateUrl: './outcome.page.html',
  styleUrl: './outcome.page.css'
})
export class OutcomePage {
  private readonly router = inject(Router);

  onBack(): void {
    void this.router.navigate(['/design/mode']);
  }
}

import { Component, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { TokensService } from './services/tokens.service';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FormsModule, ButtonModule, ConfirmDialog],
  providers: [ConfirmationService],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('AI-Assisted-Planning');

  constructor(
    private tokenService: TokensService,
    private router: Router,
    private confirm: ConfirmationService
  ) {}

  isAuthRoute(): boolean {
    return this.router.url.includes('/auth');
  }

  resetTokens(event: Event) {
    this.confirm.confirm({
      target: event.target as EventTarget,
      message:
        'This will remove your saved Jira and GPT tokens from this device.\n You’ll need to authenticate again to continue.\n\
                Are you sure you want to proceed?',
      header: 'Reset Tokens?',
      icon: 'pi pi-exclamation-triangle',
      closable: true,
      closeOnEscape: true,
      rejectButtonProps: {
        label: 'No',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: {
        label: 'Yes',
      },
      accept: () => {
        this.tokenService.clearTokens();
        this.router.navigate(['/authenticate']);
      },
    });
  }
}

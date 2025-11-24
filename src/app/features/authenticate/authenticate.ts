import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  NonNullableFormBuilder,
} from '@angular/forms';

import { CardModule } from 'primeng/card';
import { FloatLabel } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';

import { TokensService } from '../../services/tokens.service';
import { encryptTokens } from '../../utils/encryption.util';

interface AuthFormData {
  jiraDomain: string;
  jiraEmail: string;
  jiraToken: string;
  gptToken: string;
  passphrase: string;
}

@Component({
  selector: 'app-authenticate',
  standalone: true,
  templateUrl: './authenticate.html',
  styleUrl: './authenticate.scss',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    FloatLabel,
    InputTextModule,
    ButtonModule,
    MessageModule,
  ],
})
export class Authenticate {
  private readonly router = inject(Router);
  private readonly tokensService = inject(TokensService);
  private readonly formBuilder = inject(NonNullableFormBuilder);

  readonly isEncrypting = signal(false);

  readonly authenticationForm = this.formBuilder.group({
    jiraDomain: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9.-]+\.atlassian\.net$/)]],
    jiraEmail: ['', [Validators.required, Validators.email]],
    jiraToken: ['', [Validators.required, Validators.minLength(10)]],
    gptToken: ['', [Validators.required, Validators.minLength(10)]],
    passphrase: ['', [Validators.required, Validators.minLength(6)]],
  });

  get formControls() {
    return this.authenticationForm.controls;
  }

  async submitForm(): Promise<void> {
    if (this.authenticationForm.invalid) {
      this.authenticationForm.markAllAsTouched();
      return;
    }

    this.isEncrypting.set(true);

    const formValue = this.authenticationForm.getRawValue();

    const { passphrase, ...tokensPayload } = formValue;

    try {
      this.tokensService.setPassphrase(passphrase);

      const encryptedTokens = await encryptTokens(JSON.stringify(tokensPayload), passphrase);

      this.tokensService.setTokens(JSON.stringify(encryptedTokens));

      setTimeout(() => {
        this.router.navigate(['/home']);
      }, 800);
    } finally {
      this.isEncrypting.set(false);
    }
  }
}

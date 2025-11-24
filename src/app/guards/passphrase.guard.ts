// passphrase.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TokensService } from '../services/tokens.service';

export const PassphraseGuard: CanActivateFn = (route, state) => {
  const tokensService = inject(TokensService);
  const router = inject(Router);

  // 1. Check if encrypted tokens exist in localStorage
  const encrypted = localStorage.getItem('TASKGEN_TOKENS');

  if (!encrypted) {
    // No tokens stored → user hasn't set up credentials yet
    router.navigate(['/authenticate']);
    return false;
  }
  // return true;
  // If passphrase already stored in memory → allow
  const existingPassphrase = tokensService.getPassphrase();
  if (existingPassphrase) return true;

  // PASS 1: Browser prompt for passphrase
  const enteredPassphrase = window.prompt('Enter your passphrase to unlock');

  // If user cancelled the prompt → deny access
  if (!enteredPassphrase) {
    router.navigate(['/authenticate']);
    return false;
  }

  // PASS 2: Try to decrypt tokens with entered passphrase
  try {
    // If your decrypt function throws → wrong passphrase
    // You don't need to actually use the decrypted result here, just validate it.
    // Example:
    // await encryptionService.decryptTokens(enteredPassphrase); (if async)
    // But for simple guard: just assign it

    tokensService.setPassphrase(enteredPassphrase);
    return true; // allow route
  } catch (e) {
    alert('Incorrect passphrase. Please try again.');
    return false;
  }
};

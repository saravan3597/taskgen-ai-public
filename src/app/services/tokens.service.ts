import { Injectable } from '@angular/core';
import { decryptTokens } from '../utils/encryption.util';

@Injectable({ providedIn: 'root' })
export class TokensService {
  private passphrase: string | null = null;

  setPassphrase(pass: string) {
    this.passphrase = pass;
  }

  getPassphrase() {
    return this.passphrase;
  }

  clearPassphrase() {
    this.passphrase = null;
  }

  async getTokens() {
    const tokens = localStorage.getItem('TASKGEN_TOKENS');
    if (tokens) {
      try {
        const decryptedTokens = await decryptTokens(JSON.parse(tokens), this.passphrase as string);
        return JSON.parse(decryptedTokens);
      } catch (error) {
        console.log(error);
      }
    }
    return null;
  }

  setTokens(encryptedTokens: string) {
    localStorage.setItem('TASKGEN_TOKENS', encryptedTokens);
  }

  clearTokens() {
    localStorage.removeItem('TASKGEN_TOKENS');
  }
}

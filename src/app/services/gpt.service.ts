import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { from, mergeMap, Observable } from 'rxjs';
import { BASE_URL, ENDPOINTS } from '../constants';
import { TokensService } from './tokens.service';

@Injectable({ providedIn: 'root' })
export class GptService {
  private readonly apiUrl = `${BASE_URL}${ENDPOINTS.GET_TASKS}`;

  constructor(private http: HttpClient, private tokenService: TokensService) {}

  getTasks(input: string): Observable<any> {
    return from(this.tokenService.getTokens()).pipe(
      mergeMap((tokens: any) =>
        this.http.post(
          this.apiUrl,
          { input },
          {
            headers: {
              'X-Gpt-Token': tokens?.gptToken,
            },
          }
        )
      )
    );
  }
}

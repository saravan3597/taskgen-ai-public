import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { from, mergeMap, Observable } from 'rxjs';
import { BASE_URL, ENDPOINTS } from '../constants';
import { JiraCreateIssueResponse, JiraIssuePayload, JiraUser } from '../types';
import { TokensService } from './tokens.service';

@Injectable({ providedIn: 'root' })
export class JiraService {
  private readonly apiUrls = {
    getUser: `${BASE_URL}${ENDPOINTS.GET_USER}`,
    createIssue: `${BASE_URL}${ENDPOINTS.CREATE_ISSUE}`,
  };

  constructor(private http: HttpClient, private tokenService: TokensService) {}

  /**
   * Gets user info on page load
   */
  getUser(): Observable<JiraUser> {
    return from(this.tokenService.getTokens()).pipe(
      mergeMap((tokens: any) =>
        this.http.get<JiraUser>(this.apiUrls.getUser, {
          headers: {
            'x-jira-domain': tokens?.jiraDomain,
            'x-jira-email': tokens?.jiraEmail,
            'x-jira-token': tokens?.jiraToken,
          },
        })
      )
    );
  }

  /**
   * Sends an array of Jira issue payloads to the backend
   * where each payload represents a single ticket.
   */
  createTickets(issueUpdates: JiraIssuePayload[]): Observable<JiraCreateIssueResponse> {
    return from(this.tokenService.getTokens()).pipe(
      mergeMap((tokens: any) =>
        this.http.post<JiraCreateIssueResponse>(
          this.apiUrls.createIssue,
          { issueUpdates },
          {
            headers: {
              'x-jira-domain': tokens?.jiraDomain,
              'x-jira-email': tokens?.jiraEmail,
              'x-jira-token': tokens?.jiraToken,
            },
          }
        )
      )
    );
  }
}

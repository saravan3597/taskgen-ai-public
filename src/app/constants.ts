import { JiraIssuePayload } from './types';

/**
 * ===========================
 *  Backend API Configuration
 * ===========================
 */
export const BASE_URL = 'http://localhost:3000';

export const ENDPOINTS = {
  GET_USER: '/get-user',
  CREATE_ISSUE: '/create-tickets',
  GET_TASKS: '/get-tasks',
};

/**
 * ===========================
 *  Jira Configuration
 * ===========================
 */
export const JIRA = {
  PROJECT_ID: '10001',
  ISSUE_TYPE_ID: '10006',
};

/**
 * ===============================
 *  Base Jira Issue Payload (ADF)
 * ===============================
 * Use this as a template and clone/modify it before sending.
 */
export const BASE_ISSUE_PAYLOAD: JiraIssuePayload = {
  fields: {
    project: { id: JIRA.PROJECT_ID },
    issuetype: { id: JIRA.ISSUE_TYPE_ID },
    summary: '', // To be filled dynamically

    description: {
      type: 'doc',
      version: 1,
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: '', // To be dynamically replaced
            },
          ],
        },
      ],
    },
  },
};

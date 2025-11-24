export interface JiraUser {
  self: string;
  accountId: string;
  accountType: 'atlassian' | string;
  emailAddress: string;
  avatarUrls: {
    '48x48': string;
    '24x24': string;
    '16x16': string;
    '32x32': string;
  };
  displayName: string;
  active: boolean;
  timeZone: string;
  locale: string;
  groups: {
    size: number;
    items: any[]; // can be typed further if needed
  };
  applicationRoles: {
    size: number;
    items: any[]; // can be typed further if needed
  };
  expand: string;
}

export interface JiraIssuePayload {
  fields: {
    project: {
      id: string;
    };
    issuetype: {
      id: string;
    };
    summary: string;
    description: JiraADFDocument;
  };
}

export interface JiraADFDocument {
  type: 'doc';
  version: number;
  content: JiraADFBlockNode[];
}

export interface JiraADFBlockNode {
  type: 'paragraph';
  content: JiraADFTextNode[];
}

export interface JiraADFTextNode {
  type: 'text';
  text: string;
}

export interface JiraCreateIssueResponse {
  issues: JiraCreatedIssue[];
  errors: JiraCreateIssueError[];
}

export interface JiraCreatedIssue {
  id: string;
  key: string;
  self: string;
}

export interface JiraCreateIssueError {
  // Jira errors can be objects or strings depending on the case.
  // Keeping it flexible but typed.
  message?: string;
  error?: string;
  [key: string]: any;
}

export interface Task {
  taskNumber: number;
  summary: string;
  description: string;
}

export interface JiraCreatedIssue {
  id: string;
  key: string;
  self: string;
}

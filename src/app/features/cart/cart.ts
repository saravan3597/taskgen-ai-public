import { Component, EventEmitter, Input, OnInit, Output, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { AccordionModule } from 'primeng/accordion';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageModule } from 'primeng/message';
import { ToastModule } from 'primeng/toast';
import { ConfirmationService, MessageService } from 'primeng/api';

import { BASE_ISSUE_PAYLOAD } from '../../constants';
import { Task, JiraIssuePayload, JiraCreatedIssue } from '../../types';
import { JiraService } from '../../services/jira.service';
import { TokensService } from '../../services/tokens.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  templateUrl: './cart.html',
  styleUrls: ['./cart.scss'],
  imports: [
    ButtonModule,
    DialogModule,
    AccordionModule,
    ConfirmDialogModule,
    MessageModule,
    ToastModule,
  ],
  providers: [ConfirmationService, MessageService],
})
export class Cart implements OnInit {
  // ---------------------------------------------
  // Signals & State
  // ---------------------------------------------
  visible = false;
  jiraDomain = '';
  isLoading = signal(false);

  @Input({ required: true }) tasksList: Task[] = [];
  @Input() jiraCreatedTasks: JiraCreatedIssue[] = [];

  @Output() taskUpdated = new EventEmitter<Task[]>();

  // ---------------------------------------------
  // Constructor (readonly injections)
  // ---------------------------------------------
  constructor(
    private readonly confirm: ConfirmationService,
    private readonly message: MessageService,
    private readonly jiraService: JiraService,
    private readonly tokenService: TokensService
  ) {}

  // ---------------------------------------------
  // Lifecycle
  // ---------------------------------------------
  async ngOnInit(): Promise<void> {
    const tokens = await this.tokenService.getTokens();

    if (tokens?.jiraDomain) {
      this.jiraDomain = `https://${tokens.jiraDomain}/browse/`;
    }
  }

  // ---------------------------------------------
  // Public Methods
  // ---------------------------------------------
  showCart(): void {
    this.visible = true;
  }

  deleteTask(event: Event, task: Task): void {
    event.stopPropagation();

    this.confirm.confirm({
      target: event.target as HTMLElement,
      header: 'Delete Task?',
      message: 'Delete this task? This action cannot be undone.',
      icon: 'pi pi-exclamation-triangle',
      closable: true,
      closeOnEscape: true,

      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: {
        label: 'Delete',
      },

      accept: () => {
        this.tasksList = this.tasksList.filter((t) => t.taskNumber !== task.taskNumber);
        this.taskUpdated.emit(this.tasksList);

        if (!this.tasksList.length) {
          this.visible = false;
        }
      },
    });
  }

  createTickets(): void {
    this.isLoading.set(true);

    const payload: JiraIssuePayload[] = this.tasksList.map((task) => {
      const issue: JiraIssuePayload = JSON.parse(JSON.stringify(BASE_ISSUE_PAYLOAD));
      issue.fields.summary = task.summary;
      issue.fields.description.content[0].content[0].text = task.description;
      return issue;
    });

    this.jiraService.createTickets(payload).subscribe({
      next: (data) => {
        this.jiraCreatedTasks = data.issues;

        this.message.add({
          severity: 'success',
          summary: `Created Jira tickets: ${this.jiraCreatedTasks.map((t) => t.key).join(', ')}`,
          sticky: true,
        });

        this.tasksList = [];
        this.taskUpdated.emit(this.tasksList);

        this.isLoading.set(false);
        this.visible = false;
      },
      error: () => {
        this.message.add({
          severity: 'error',
          summary: 'Something went wrong while creating your Jira tickets.',
          detail: 'Please try again.',
          life: 5000,
        });

        this.isLoading.set(false);
      },
    });
  }

  // ---------------------------------------------
  // Formatting Methods
  // ---------------------------------------------

  formatDescription(text: string): string[] {
    return text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.startsWith('-'))
      .map((line) => line.replace('- ', ''));
  }
}

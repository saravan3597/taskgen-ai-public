import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  signal,
  computed,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { TextareaModule } from 'primeng/textarea';
import { FloatLabel } from 'primeng/floatlabel';
import { CardModule } from 'primeng/card';
import { BadgeModule } from 'primeng/badge';
import { OverlayBadgeModule } from 'primeng/overlaybadge';
import { MessageModule } from 'primeng/message';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { ProgressSpinnerModule } from 'primeng/progressspinner';

import { ConfirmationService, MessageService } from 'primeng/api';

import { Cart } from '../cart/cart';
import { GptService } from '../../services/gpt.service';
import { parseTasks } from '../../utils/task-parser.util';
import { JiraUser, Task } from '../../types';
import { JiraService } from '../../services/jira.service';
import { CanLeavePage } from '../../guards/can-deactivate.guard';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    TextareaModule,
    FloatLabel,
    CardModule,
    BadgeModule,
    OverlayBadgeModule,
    MessageModule,
    ConfirmDialogModule,
    ToastModule,
    InputTextModule,
    ProgressSpinnerModule,
    Cart,
  ],
  providers: [ConfirmationService, MessageService],
})
export class Home implements OnInit, AfterViewInit, CanLeavePage {
  // ---------------- UI State ----------------
  readonly title = signal('AI-Assisted-Planning');
  readonly promptText = signal('');
  readonly thoughtText = signal('');
  readonly fetchingUserData = signal(true);
  readonly isLoading = signal(false);

  readonly promptInputLabel = signal('Hey {{username}}, how can I help?');

  userData: JiraUser | null = null;

  // ---------------- Task State ----------------
  readonly tasks = signal<Task[]>([]);
  readonly tasksInCart = signal<Task[]>([]);

  readonly hasAnyTasks = computed(() => this.tasks().length > 0 || this.tasksInCart().length > 0);

  @ViewChild('cartComponentRef') cart!: Cart;
  @ViewChild('goalInput') goalInput!: ElementRef<HTMLTextAreaElement>;

  constructor(
    private readonly confirmationService: ConfirmationService,
    private readonly messageService: MessageService,
    private readonly gptService: GptService,
    private readonly jiraService: JiraService
  ) {}

  ngOnInit(): void {
    this.loadUser();
  }

  ngAfterViewInit(): void {
    queueMicrotask(() => this.goalInput?.nativeElement.focus());
  }

  // ================= USER =================
  private loadUser(): void {
    this.jiraService.getUser().subscribe({
      next: (data: JiraUser) => {
        this.userData = data;
        this.promptInputLabel.set(
          this.promptInputLabel().replace('{{username}}', data.displayName)
        );
        this.fetchingUserData.set(false);
      },
      error: () => {
        this.showWarning('OOPS!', 'Something went wrong while fetching user details');
        this.fetchingUserData.set(false);
      },
    });
  }

  // ================= GPT TASK HANDLING =================
  private fetchGPTTasks(): void {
    this.isLoading.set(true);
    this.tasks.set([]);
    this.tasksInCart.set([]);

    const cleanPrompt = this.sanitizeInput(this.promptText());
    this.gptService.getTasks(cleanPrompt).subscribe({
      next: (response: any) => this.handleGPTResponse(response),
      error: (err) => {
        this.showError(err?.message || 'Error', 'Something went wrong.');
        this.isLoading.set(false);
      },
    });
  }

  private handleGPTResponse(response: any): void {
    const message = response.output?.find((item: any) => item.type === 'message');
    const text = message?.content?.[0]?.text || '';

    this.thoughtText.set(text);

    if (text === 'Irrelevant Prompt') {
      this.showWarning(
        text,
        `It doesn't look like you're trying to generate tasks for a problem solution.`
      );
    } else {
      this.tasks.set(parseTasks(text));
    }

    this.isLoading.set(false);
  }

  // ================= USER INPUT HANDLER =================
  getResponseFromGPT(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;

    if (keyboardEvent.shiftKey) return;

    event.preventDefault();

    if (!this.hasAnyTasks()) {
      return this.fetchGPTTasks();
    }

    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Existing tasks will be removed. Continue?',
      header: 'Confirm Action',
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
      accept: () => this.fetchGPTTasks(),
    });
  }

  // ================= CART OPERATIONS =================
  addToCart(task: Task): void {
    this.tasksInCart.set([...this.tasksInCart(), task]);
    this.tasks.set(this.tasks().filter((t) => t.taskNumber !== task.taskNumber));
  }

  deleteTask(event: Event, task: Task): void {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Are you sure you want to delete this task?',
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: {
        label: 'No',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: { label: 'Yes' },
      accept: () => this.tasks.set(this.tasks().filter((t) => t.taskNumber !== task.taskNumber)),
    });
  }

  cartClicked(): void {
    if (!this.tasksInCart().length) {
      return this.showWarning(
        'Empty Task Cart',
        'No tasks in your cart yet. Add some to review them.'
      );
    }

    this.cart.showCart();
  }

  cartTasksUpdated(updated: Task[]): void {
    this.tasksInCart.set(updated);
  }

  // ================= FORMATTERS =================
  formatDescription(text: string): string[] {
    return text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.startsWith('-'))
      .map((line) => line.replace('- ', ''));
  }

  // ================= NOTIFICATIONS =================
  private showWarning(summary: string, detail: string): void {
    this.messageService.add({ severity: 'warn', summary, detail, life: 4000 });
  }

  private showError(summary: string, detail: string): void {
    this.messageService.add({ severity: 'error', summary, detail, life: 3000 });
  }

  canLeave(): boolean {
    return !(this.tasks().length || this.tasksInCart().length || this.promptText());
  }

  // ================= SANITIZATION =================
  onPromptChange(value: string): void {
    this.promptText.set(this.sanitizeInput(value));
  }

  private sanitizeInput(value: string): string {
    if (!value) return '';

    return value
      .replace(/<[^>]*>?/gm, '') // Remove all HTML tags
      .replace(/javascript:/gi, '') // Prevent JS injection
      .replace(/on\w+=/gi, '') // Remove inline events
      .trim();
  }
}

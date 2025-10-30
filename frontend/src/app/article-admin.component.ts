import { Component, OnInit } from '@angular/core';
import { AdminService, PostRecord } from './admin.service';

@Component({
  selector: 'app-article-admin',
  template: `
    <h1>Article Worker Admin Panel</h1>
    <button (click)="onTriggerPost()" [disabled]="loading">
      {{ loading ? 'Posting...' : 'Trigger New Post' }}
    </button>
    <p *ngIf="errorMessage" class="error-message">{{ errorMessage }}</p>

    <div class="post-list" *ngIf="posts.length > 0; else noPosts">
      <div *ngFor="let post of posts" class="post-item">
        <small>{{ post.timestamp | date:'medium' }}</small>
        <p>{{ post.content | slice:0:150 }}{{ post.content.length > 150 ? '...' : '' }}</p>
        <small>Facebook Post ID: {{ post.facebookPostId }}</small>
      </div>
    </div>
    <ng-template #noPosts>
      <p>No posts yet.</p>
    </ng-template>
  `,
  styles: [`
    .error-message {
      color: red;
      margin-top: 10px;
    }
  `]
})
export class ArticleAdminComponent implements OnInit {
  posts: PostRecord[] = [];
  loading = false;
  errorMessage = '';

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadPosts();
  }

  loadPosts(): void {
    this.errorMessage = '';
    this.adminService.getPostHistory().subscribe({
      next: (data) => {
        this.posts = data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      },
      error: (err) => {
        this.errorMessage = err.message || 'Error loading posts';
      }
    });
  }

  onTriggerPost(): void {
    this.errorMessage = '';
    this.loading = true;
    this.adminService.triggerPost().subscribe({
      next: () => {
        this.loading = false;
        this.loadPosts();
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.message || 'Error triggering post';
      }
    });
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ClientService } from '../../services/client.service';
import { Client } from '../../models/client.model';

@Component({
  selector: 'app-client-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './client-detail.component.html',
  styleUrls: ['./client-detail.component.css']
})
export class ClientDetailComponent implements OnInit {
  client: Client | null = null;
  loading = true;
  error: string | null = null;
  clientId: number | null = null;

  constructor(
    private clientService: ClientService,
    private activatedRoute: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.activatedRoute.params.subscribe(params => {
      if (params['id']) {
        const id = Number(params['id']);
        this.clientId = id;
        this.loadClient(id);
      }
    });
  }

  loadClient(id: number): void {
    this.loading = true;
    this.error = null;
    this.clientService.getClientById(id).subscribe({
      next: (data) => {
        this.client = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading client:', err);
        this.error = 'Failed to load client details.';
        this.loading = false;
      }
    });
  }

  editClient(): void {
    if (this.clientId) {
      this.router.navigate(['/edit', this.clientId]);
    }
  }

  deleteClient(): void {
    if (!this.clientId) return;
    if (confirm('Are you sure you want to delete this client?')) {
      this.clientService.deleteClient(this.clientId).subscribe({
        next: () => {
          this.router.navigate(['/']);
        },
        error: (err) => {
          console.error('Error deleting client:', err);
          alert('Failed to delete client.');
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/']);
  }
}

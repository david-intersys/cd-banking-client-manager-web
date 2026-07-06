import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ClientService } from '../../services/client.service';
import { ACCOUNT_TYPES } from '../../models/client.model';

@Component({
  selector: 'app-client-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './client-form.component.html',
  styleUrls: ['./client-form.component.css']
})
export class ClientFormComponent implements OnInit {
  clientForm: FormGroup;
  isEditMode = false;
  loading = false;
  error: string | null = null;
  accountTypes = ACCOUNT_TYPES;
  clientId: number | null = null;

  constructor(
    private formBuilder: FormBuilder,
    private clientService: ClientService,
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {
    this.clientForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      accountType: ['', Validators.required],
      balance: ['', [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.activatedRoute.params.subscribe(params => {
      if (params['id']) {
        const id = Number(params['id']);
        this.clientId = id;
        this.isEditMode = true;
        this.loadClient(id);
      }
    });
  }

  loadClient(id: number): void {
    this.loading = true;
    this.clientService.getClientById(id).subscribe({
      next: (client) => {
        this.clientForm.patchValue(client);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading client:', err);
        this.error = 'Failed to load client data.';
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.clientForm.invalid) {
      return;
    }

    this.loading = true;
    this.error = null;
    const formValue = this.clientForm.value;

    if (this.isEditMode && this.clientId) {
      this.clientService.updateClient(this.clientId, formValue).subscribe({
        next: () => {
          this.loading = false;
          this.router.navigate(['/']);
        },
        error: (err) => {
          console.error('Error updating client:', err);
          this.error = err.error?.message || 'Failed to update client.';
          this.loading = false;
        }
      });
    } else {
      this.clientService.createClient(formValue).subscribe({
        next: () => {
          this.loading = false;
          this.router.navigate(['/']);
        },
        error: (err) => {
          console.error('Error creating client:', err);
          this.error = err.error?.message || 'Failed to create client.';
          this.loading = false;
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/']);
  }

  get name() {
    return this.clientForm.get('name');
  }

  get email() {
    return this.clientForm.get('email');
  }

  get accountType() {
    return this.clientForm.get('accountType');
  }

  get balance() {
    return this.clientForm.get('balance');
  }
}

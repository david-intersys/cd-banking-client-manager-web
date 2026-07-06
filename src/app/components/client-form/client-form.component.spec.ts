import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ClientFormComponent } from './client-form.component';
import { ClientService } from '../../services/client.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Client } from '../../models/client.model';

describe('ClientFormComponent', () => {
  let component: ClientFormComponent;
  let fixture: ComponentFixture<ClientFormComponent>;
  let clientService: jasmine.SpyObj<ClientService>;
  let router: jasmine.SpyObj<Router>;
  let activatedRoute: any;

  const mockClient: Client = {
    id: 1,
    name: 'John Doe',
    email: 'john@example.com',
    accountType: 'SAVINGS',
    balance: 5000
  };

  beforeEach(async () => {
    const clientServiceSpy = jasmine.createSpyObj('ClientService', [
      'getClientById',
      'createClient',
      'updateClient'
    ]);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [ClientFormComponent, ReactiveFormsModule, HttpClientTestingModule, RouterTestingModule],
      providers: [
        { provide: ClientService, useValue: clientServiceSpy },
        { provide: Router, useValue: routerSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({})
          }
        }
      ]
    }).compileComponents();

    clientService = TestBed.inject(ClientService) as jasmine.SpyObj<ClientService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    activatedRoute = TestBed.inject(ActivatedRoute);
    fixture = TestBed.createComponent(ClientFormComponent);
    component = fixture.componentInstance;
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize form with empty values', () => {
      expect(component.clientForm.get('name')?.value).toBe('');
      expect(component.clientForm.get('email')?.value).toBe('');
      expect(component.clientForm.get('accountType')?.value).toBe('');
      expect(component.clientForm.get('balance')?.value).toBe('');
    });

    it('should initialize in create mode', () => {
      expect(component.isEditMode).toBe(false);
      expect(component.clientId).toBeNull();
    });

    it('should have account types available', () => {
      expect(component.accountTypes.length).toBeGreaterThan(0);
      expect(component.accountTypes.some(at => at.value === 'SAVINGS')).toBe(true);
      expect(component.accountTypes.some(at => at.value === 'CHECKING')).toBe(true);
    });
  });

  describe('Edit Mode Initialization', () => {
    it('should load client in edit mode when id param exists', () => {
      activatedRoute.params = of({ id: '1' });
      clientService.getClientById.and.returnValue(of(mockClient));

      component.ngOnInit();

      expect(component.isEditMode).toBe(true);
      expect(component.clientId).toBe(1);
      expect(clientService.getClientById).toHaveBeenCalledWith(1);
    });

    it('should populate form with client data in edit mode', () => {
      activatedRoute.params = of({ id: '1' });
      clientService.getClientById.and.returnValue(of(mockClient));

      component.ngOnInit();

      expect(component.clientForm.get('name')?.value).toBe('John Doe');
      expect(component.clientForm.get('email')?.value).toBe('john@example.com');
      expect(component.clientForm.get('accountType')?.value).toBe('SAVINGS');
      expect(component.clientForm.get('balance')?.value).toBe(5000);
    });

    it('should set loading to false after loading client', () => {
      activatedRoute.params = of({ id: '1' });
      clientService.getClientById.and.returnValue(of(mockClient));

      component.ngOnInit();

      expect(component.loading).toBe(false);
    });

    it('should handle error loading client in edit mode', () => {
      activatedRoute.params = of({ id: '1' });
      clientService.getClientById.and.returnValue(throwError(() => new Error('Load failed')));
      spyOn(console, 'error');

      component.ngOnInit();

      expect(component.error).toBe('Failed to load client data.');
      expect(component.loading).toBe(false);
    });
  });

  describe('Form Validation', () => {
    it('should be invalid when empty', () => {
      expect(component.clientForm.valid).toBe(false);
    });

    it('should validate name is required', () => {
      const nameControl = component.clientForm.get('name');
      nameControl?.setValue('');
      expect(nameControl?.hasError('required')).toBe(true);
    });

    it('should validate name minimum length', () => {
      const nameControl = component.clientForm.get('name');
      nameControl?.setValue('J');
      expect(nameControl?.hasError('minlength')).toBe(true);
    });

    it('should validate name maximum length', () => {
      const nameControl = component.clientForm.get('name');
      nameControl?.setValue('a'.repeat(101));
      expect(nameControl?.hasError('maxlength')).toBe(true);
    });

    it('should accept valid name', () => {
      const nameControl = component.clientForm.get('name');
      nameControl?.setValue('John Doe');
      expect(nameControl?.valid).toBe(true);
    });

    it('should validate email is required', () => {
      const emailControl = component.clientForm.get('email');
      emailControl?.setValue('');
      expect(emailControl?.hasError('required')).toBe(true);
    });

    it('should validate email format', () => {
      const emailControl = component.clientForm.get('email');
      emailControl?.setValue('invalid-email');
      expect(emailControl?.hasError('email')).toBe(true);
    });

    it('should accept valid email', () => {
      const emailControl = component.clientForm.get('email');
      emailControl?.setValue('test@example.com');
      expect(emailControl?.valid).toBe(true);
    });

    it('should validate account type is required', () => {
      const accountTypeControl = component.clientForm.get('accountType');
      accountTypeControl?.setValue('');
      expect(accountTypeControl?.hasError('required')).toBe(true);
    });

    it('should validate balance is required', () => {
      const balanceControl = component.clientForm.get('balance');
      balanceControl?.setValue('');
      expect(balanceControl?.hasError('required')).toBe(true);
    });

    it('should validate balance minimum value', () => {
      const balanceControl = component.clientForm.get('balance');
      balanceControl?.setValue(-100);
      expect(balanceControl?.hasError('min')).toBe(true);
    });

    it('should accept zero balance', () => {
      const balanceControl = component.clientForm.get('balance');
      balanceControl?.setValue(0);
      expect(balanceControl?.valid).toBe(true);
    });

    it('should be valid with all correct data', () => {
      component.clientForm.patchValue({
        name: 'John Doe',
        email: 'john@example.com',
        accountType: 'SAVINGS',
        balance: 5000
      });
      expect(component.clientForm.valid).toBe(true);
    });
  });

  describe('onSubmit - Create Mode', () => {
    beforeEach(() => {
      component.isEditMode = false;
      component.clientForm.patchValue({
        name: 'New Client',
        email: 'new@example.com',
        accountType: 'CHECKING',
        balance: 1000
      });
    });

    it('should create client with valid form', () => {
      const newClient: Client = {
        name: 'New Client',
        email: 'new@example.com',
        accountType: 'CHECKING',
        balance: 1000
      };
      clientService.createClient.and.returnValue(of({ id: 2, ...newClient }));

      component.onSubmit();

      expect(clientService.createClient).toHaveBeenCalledWith(newClient);
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should not submit when form is invalid', () => {
      component.clientForm.get('name')?.setValue('');

      component.onSubmit();

      expect(clientService.createClient).not.toHaveBeenCalled();
    });

    it('should handle create error', () => {
      clientService.createClient.and.returnValue(throwError(() => ({ error: { message: 'Creation failed' } })));
      spyOn(console, 'error');

      component.onSubmit();

      expect(component.error).toBe('Creation failed');
      expect(component.loading).toBe(false);
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should use generic error message if no specific message', () => {
      clientService.createClient.and.returnValue(throwError(() => new Error('Unknown error')));
      spyOn(console, 'error');

      component.onSubmit();

      expect(component.error).toBe('Failed to create client.');
    });

    it('should set loading to false after submit completes', () => {
      component.loading = true;
      clientService.createClient.and.returnValue(of({ id: 2, name: 'Test', email: 'test@test.com', accountType: 'SAVINGS', balance: 0 }));

      component.onSubmit();

      expect(component.loading).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });
  });

  describe('onSubmit - Edit Mode', () => {
    beforeEach(() => {
      component.isEditMode = true;
      component.clientId = 1;
      component.clientForm.patchValue({
        name: 'Updated Client',
        email: 'updated@example.com',
        accountType: 'CHECKING',
        balance: 2000
      });
    });

    it('should update client in edit mode', () => {
      const updatedClient: Client = {
        id: 1,
        name: 'Updated Client',
        email: 'updated@example.com',
        accountType: 'CHECKING',
        balance: 2000
      };
      clientService.updateClient.and.returnValue(of(updatedClient));

      component.onSubmit();

      expect(clientService.updateClient).toHaveBeenCalledWith(1, jasmine.objectContaining({
        name: 'Updated Client',
        email: 'updated@example.com'
      }));
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should handle update error', () => {
      clientService.updateClient.and.returnValue(throwError(() => ({ error: { message: 'Update failed' } })));
      spyOn(console, 'error');

      component.onSubmit();

      expect(component.error).toBe('Update failed');
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should clear error before submitting', () => {
      component.error = 'Previous error';
      clientService.updateClient.and.returnValue(of({ id: 1, name: 'Test', email: 'test@test.com', accountType: 'SAVINGS', balance: 0 }));

      component.onSubmit();

      expect(component.error).toBeNull();
    });
  });

  describe('cancel', () => {
    it('should navigate to home page', () => {
      component.cancel();

      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should navigate even with unsaved form data', () => {
      component.clientForm.patchValue({
        name: 'Unsaved Data',
        email: 'unsaved@test.com'
      });

      component.cancel();

      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });
  });

  describe('Integration Tests', () => {
    it('should complete full create flow', () => {
      const newClient: Client = {
        name: 'Alice Johnson',
        email: 'alice@example.com',
        accountType: 'SAVINGS',
        balance: 7500
      };
      clientService.createClient.and.returnValue(of({ id: 3, ...newClient }));

      component.clientForm.patchValue(newClient);
      component.onSubmit();

      expect(clientService.createClient).toHaveBeenCalledWith(newClient);
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should complete full edit flow', () => {
      activatedRoute.params = of({ id: '1' });
      clientService.getClientById.and.returnValue(of(mockClient));
      clientService.updateClient.and.returnValue(of({ ...mockClient, name: 'Updated' }));

      component.ngOnInit();
      component.clientForm.patchValue({ name: 'Updated' });
      component.onSubmit();

      expect(clientService.getClientById).toHaveBeenCalled();
      expect(clientService.updateClient).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });
  });
});

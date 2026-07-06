import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ClientListComponent } from './client-list.component';
import { ClientService } from '../../services/client.service';
import { of, throwError } from 'rxjs';
import { Client } from '../../models/client.model';

describe('ClientListComponent', () => {
  let component: ClientListComponent;
  let fixture: ComponentFixture<ClientListComponent>;
  let clientService: jasmine.SpyObj<ClientService>;

  const mockClients: Client[] = [
    { id: 1, name: 'John Doe', email: 'john@example.com', accountType: 'SAVINGS', balance: 1000 },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', accountType: 'CHECKING', balance: 2000 },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', accountType: 'SAVINGS', balance: 1500 }
  ];

  beforeEach(async () => {
    const clientServiceSpy = jasmine.createSpyObj('ClientService', [
      'getAllClients',
      'deleteClient'
    ]);

    await TestBed.configureTestingModule({
      imports: [ClientListComponent, HttpClientTestingModule, RouterTestingModule],
      providers: [
        { provide: ClientService, useValue: clientServiceSpy }
      ]
    }).compileComponents();

    clientService = TestBed.inject(ClientService) as jasmine.SpyObj<ClientService>;
    fixture = TestBed.createComponent(ClientListComponent);
    component = fixture.componentInstance;
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with empty clients and loading true', () => {
      expect(component.clients).toEqual([]);
      expect(component.loading).toBe(true);
      expect(component.error).toBeNull();
    });

    it('should load clients on ngOnInit', () => {
      clientService.getAllClients.and.returnValue(of(mockClients));
      
      component.ngOnInit();

      expect(clientService.getAllClients).toHaveBeenCalled();
      expect(component.clients).toEqual(mockClients);
      expect(component.loading).toBe(false);
    });
  });

  describe('loadClients', () => {
    it('should load clients successfully', () => {
      clientService.getAllClients.and.returnValue(of(mockClients));

      component.loadClients();

      expect(component.clients).toEqual(mockClients);
      expect(component.loading).toBe(false);
      expect(component.error).toBeNull();
    });

    it('should handle empty client list', () => {
      clientService.getAllClients.and.returnValue(of([]));

      component.loadClients();

      expect(component.clients.length).toBe(0);
      expect(component.loading).toBe(false);
    });

    it('should set loading to false after fetching completes', () => {
      component.loading = true;
      clientService.getAllClients.and.returnValue(of(mockClients));

      component.loadClients();

      expect(component.loading).toBe(false);
      expect(component.clients).toEqual(mockClients);
    });

    it('should handle error when loading clients', () => {
      const error = new Error('Failed to load');
      clientService.getAllClients.and.returnValue(throwError(() => error));
      spyOn(console, 'error');

      component.loadClients();

      expect(component.loading).toBe(false);
      expect(component.error).toBe('Failed to load clients. Please try again.');
      expect(console.error).toHaveBeenCalled();
    });

    it('should clear error before loading', () => {
      component.error = 'Previous error';
      clientService.getAllClients.and.returnValue(of(mockClients));

      component.loadClients();

      expect(component.error).toBeNull();
    });

    it('should reset loading state on error', () => {
      clientService.getAllClients.and.returnValue(throwError(() => new Error('Load failed')));
      spyOn(console, 'error');

      component.loadClients();

      expect(component.loading).toBe(false);
    });
  });

  describe('deleteClient', () => {
    beforeEach(() => {
      component.clients = [...mockClients];
    });

    it('should delete client when confirmed', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      clientService.deleteClient.and.returnValue(of(void 0));

      component.deleteClient(1);

      expect(clientService.deleteClient).toHaveBeenCalledWith(1);
      expect(component.clients.length).toBe(2);
      expect(component.clients.find(c => c.id === 1)).toBeUndefined();
    });

    it('should not delete client when not confirmed', () => {
      spyOn(window, 'confirm').and.returnValue(false);

      component.deleteClient(1);

      expect(clientService.deleteClient).not.toHaveBeenCalled();
      expect(component.clients.length).toBe(3);
    });

    it('should not delete when id is undefined', () => {
      spyOn(window, 'confirm');
      
      component.deleteClient(undefined);

      expect(window.confirm).not.toHaveBeenCalled();
      expect(clientService.deleteClient).not.toHaveBeenCalled();
    });

    it('should handle delete error', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      spyOn(window, 'alert');
      clientService.deleteClient.and.returnValue(throwError(() => new Error('Delete failed')));
      spyOn(console, 'error');

      component.deleteClient(1);

      expect(window.alert).toHaveBeenCalledWith('Failed to delete client.');
      expect(console.error).toHaveBeenCalled();
      expect(component.clients.length).toBe(3);
    });

    it('should remove correct client from list', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      clientService.deleteClient.and.returnValue(of(void 0));

      component.deleteClient(2);

      expect(component.clients.map(c => c.id)).toEqual([1, 3]);
    });

    it('should handle delete of last client', () => {
      component.clients = [mockClients[0]];
      spyOn(window, 'confirm').and.returnValue(true);
      clientService.deleteClient.and.returnValue(of(void 0));

      component.deleteClient(1);

      expect(component.clients.length).toBe(0);
    });

    it('should not filter clients if id does not exist', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      clientService.deleteClient.and.returnValue(of(void 0));
      const originalLength = component.clients.length;

      component.deleteClient(999);

      expect(component.clients.length).toBe(originalLength);
    });
  });
});

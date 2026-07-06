import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ClientDetailComponent } from './client-detail.component';
import { ClientService } from '../../services/client.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Client } from '../../models/client.model';

describe('ClientDetailComponent', () => {
  let component: ClientDetailComponent;
  let fixture: ComponentFixture<ClientDetailComponent>;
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
      'deleteClient'
    ]);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [ClientDetailComponent, HttpClientTestingModule, RouterTestingModule],
      providers: [
        { provide: ClientService, useValue: clientServiceSpy },
        { provide: Router, useValue: routerSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({ id: '1' })
          }
        }
      ]
    }).compileComponents();

    clientService = TestBed.inject(ClientService) as jasmine.SpyObj<ClientService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    activatedRoute = TestBed.inject(ActivatedRoute);
    fixture = TestBed.createComponent(ClientDetailComponent);
    component = fixture.componentInstance;
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with null client and loading true', () => {
      expect(component.client).toBeNull();
      expect(component.loading).toBe(true);
      expect(component.error).toBeNull();
    });

    it('should load client on ngOnInit when id param exists', () => {
      clientService.getClientById.and.returnValue(of(mockClient));

      component.ngOnInit();

      expect(clientService.getClientById).toHaveBeenCalledWith(1);
      expect(component.clientId).toBe(1);
      expect(component.client).toEqual(mockClient);
    });

    it('should handle route without id param', () => {
      activatedRoute.params = of({});

      component.ngOnInit();

      expect(component.clientId).toBeNull();
      expect(clientService.getClientById).not.toHaveBeenCalled();
    });
  });

  describe('loadClient', () => {
    it('should load client successfully', () => {
      clientService.getClientById.and.returnValue(of(mockClient));

      component.loadClient(1);

      expect(clientService.getClientById).toHaveBeenCalledWith(1);
      expect(component.client).toEqual(mockClient);
      expect(component.loading).toBe(false);
      expect(component.error).toBeNull();
    });

    it('should set loading to false after loading completes', () => {
      component.loading = true;
      clientService.getClientById.and.returnValue(of(mockClient));

      component.loadClient(1);

      expect(component.loading).toBe(false);
      expect(component.client).toEqual(mockClient);
    });

    it('should handle error when loading client', () => {
      const error = new Error('Failed to load');
      clientService.getClientById.and.returnValue(throwError(() => error));
      spyOn(console, 'error');

      component.loadClient(1);

      expect(component.loading).toBe(false);
      expect(component.error).toBe('Failed to load client details.');
      expect(console.error).toHaveBeenCalled();
    });

    it('should clear previous error before loading', () => {
      component.error = 'Previous error';
      clientService.getClientById.and.returnValue(of(mockClient));

      component.loadClient(1);

      expect(component.error).toBeNull();
    });

    it('should handle 404 error', () => {
      const error = new Error('Not found');
      clientService.getClientById.and.returnValue(throwError(() => error));
      spyOn(console, 'error');

      component.loadClient(999);

      expect(component.error).toBe('Failed to load client details.');
      expect(component.loading).toBe(false);
    });
  });

  describe('editClient', () => {
    it('should navigate to edit page with client id', () => {
      component.clientId = 1;

      component.editClient();

      expect(router.navigate).toHaveBeenCalledWith(['/edit', 1]);
    });

    it('should not navigate when clientId is null', () => {
      component.clientId = null;

      component.editClient();

      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should navigate with correct client id', () => {
      component.clientId = 42;

      component.editClient();

      expect(router.navigate).toHaveBeenCalledWith(['/edit', 42]);
    });
  });

  describe('deleteClient', () => {
    beforeEach(() => {
      component.clientId = 1;
    });

    it('should delete client when confirmed', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      clientService.deleteClient.and.returnValue(of(void 0));

      component.deleteClient();

      expect(clientService.deleteClient).toHaveBeenCalledWith(1);
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should not delete when user cancels confirmation', () => {
      spyOn(window, 'confirm').and.returnValue(false);

      component.deleteClient();

      expect(clientService.deleteClient).not.toHaveBeenCalled();
    });

    it('should not delete when clientId is null', () => {
      component.clientId = null;
      spyOn(window, 'confirm');

      component.deleteClient();

      expect(window.confirm).not.toHaveBeenCalled();
      expect(clientService.deleteClient).not.toHaveBeenCalled();
    });

    it('should show alert on delete error', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      spyOn(window, 'alert');
      clientService.deleteClient.and.returnValue(throwError(() => new Error('Delete failed')));
      spyOn(console, 'error');

      component.deleteClient();

      expect(window.alert).toHaveBeenCalledWith('Failed to delete client.');
      expect(console.error).toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalledWith(['/']);
    });

    it('should navigate to home after successful deletion', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      clientService.deleteClient.and.returnValue(of(void 0));

      component.deleteClient();

      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should call deleteClient with correct id', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      clientService.deleteClient.and.returnValue(of(void 0));
      component.clientId = 123;

      component.deleteClient();

      expect(clientService.deleteClient).toHaveBeenCalledWith(123);
    });
  });

  describe('goBack', () => {
    it('should navigate back to home', () => {
      component.goBack();

      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should navigate to root regardless of clientId', () => {
      component.clientId = 5;

      component.goBack();

      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });
  });

  describe('Integration', () => {
    it('should load client and allow editing', () => {
      clientService.getClientById.and.returnValue(of(mockClient));

      component.ngOnInit();
      component.editClient();

      expect(clientService.getClientById).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/edit', 1]);
    });

    it('should load client and allow deletion', () => {
      clientService.getClientById.and.returnValue(of(mockClient));
      spyOn(window, 'confirm').and.returnValue(true);
      clientService.deleteClient.and.returnValue(of(void 0));

      component.ngOnInit();
      component.deleteClient();

      expect(clientService.getClientById).toHaveBeenCalled();
      expect(clientService.deleteClient).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });
  });
});

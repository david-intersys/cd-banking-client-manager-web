import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ClientService } from './client.service';
import { Client } from '../models/client.model';

describe('ClientService', () => {
  let service: ClientService;
  let httpMock: HttpTestingController;
  const apiUrl = 'http://localhost:8080/api/clients';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ClientService]
    });

    service = TestBed.inject(ClientService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('getAllClients', () => {
    it('should return a list of clients', () => {
      const mockClients: Client[] = [
        { id: 1, name: 'John Doe', email: 'john@example.com', accountType: 'SAVINGS', balance: 1000 },
        { id: 2, name: 'Jane Smith', email: 'jane@example.com', accountType: 'CHECKING', balance: 2000 }
      ];

      service.getAllClients().subscribe(clients => {
        expect(clients).toEqual(mockClients);
        expect(clients.length).toBe(2);
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('GET');
      req.flush(mockClients);
    });

    it('should handle empty client list', () => {
      service.getAllClients().subscribe(clients => {
        expect(clients.length).toBe(0);
      });

      const req = httpMock.expectOne(apiUrl);
      req.flush([]);
    });

    it('should handle HTTP error', () => {
      service.getAllClients().subscribe(
        () => fail('should have failed'),
        (error) => {
          expect(error.status).toBe(500);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush('Server error', { status: 500, statusText: 'Server Error' });
    });
  });

  describe('getClientById', () => {
    it('should return a single client by id', () => {
      const mockClient: Client = { id: 1, name: 'John Doe', email: 'john@example.com', accountType: 'SAVINGS', balance: 1000 };

      service.getClientById(1).subscribe(client => {
        expect(client).toEqual(mockClient);
        expect(client.id).toBe(1);
      });

      const req = httpMock.expectOne(`${apiUrl}/1`);
      expect(req.request.method).toBe('GET');
      req.flush(mockClient);
    });

    it('should handle client not found error', () => {
      service.getClientById(999).subscribe(
        () => fail('should have failed'),
        (error) => {
          expect(error.status).toBe(404);
        }
      );

      const req = httpMock.expectOne(`${apiUrl}/999`);
      req.flush('Not Found', { status: 404, statusText: 'Not Found' });
    });

    it('should construct correct URL for different client ids', () => {
      service.getClientById(42).subscribe();
      const req = httpMock.expectOne(`${apiUrl}/42`);
      expect(req.request.method).toBe('GET');
      req.flush({});
    });
  });

  describe('createClient', () => {
    it('should create a new client', () => {
      const newClient: Client = { name: 'Alice Johnson', email: 'alice@example.com', accountType: 'CHECKING', balance: 5000 };
      const mockResponse: Client = { id: 3, ...newClient };

      service.createClient(newClient).subscribe(client => {
        expect(client).toEqual(mockResponse);
        expect(client.id).toBe(3);
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(newClient);
      req.flush(mockResponse);
    });

    it('should handle validation error on create', () => {
      const invalidClient: Client = { name: '', email: 'invalid', accountType: 'SAVINGS', balance: -100 };

      service.createClient(invalidClient).subscribe(
        () => fail('should have failed'),
        (error) => {
          expect(error.status).toBe(400);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush('Validation error', { status: 400, statusText: 'Bad Request' });
    });

    it('should send correct payload to server', () => {
      const client: Client = { name: 'Test Client', email: 'test@example.com', accountType: 'SAVINGS', balance: 1000 };

      service.createClient(client).subscribe();

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.name).toBe('Test Client');
      expect(req.request.body.email).toBe('test@example.com');
      expect(req.request.body.accountType).toBe('SAVINGS');
      expect(req.request.body.balance).toBe(1000);
      req.flush({ id: 1, ...client });
    });
  });

  describe('updateClient', () => {
    it('should update an existing client', () => {
      const updatedClient: Client = { id: 1, name: 'Updated Name', email: 'updated@example.com', accountType: 'CHECKING', balance: 1500 };

      service.updateClient(1, updatedClient).subscribe(client => {
        expect(client).toEqual(updatedClient);
      });

      const req = httpMock.expectOne(`${apiUrl}/1`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updatedClient);
      req.flush(updatedClient);
    });

    it('should handle update error', () => {
      const client: Client = { id: 1, name: 'John', email: 'john@example.com', accountType: 'SAVINGS', balance: 1000 };

      service.updateClient(1, client).subscribe(
        () => fail('should have failed'),
        (error) => {
          expect(error.status).toBe(500);
        }
      );

      const req = httpMock.expectOne(`${apiUrl}/1`);
      req.flush('Server error', { status: 500, statusText: 'Server Error' });
    });

    it('should include id in URL and client in body', () => {
      const client: Client = { id: 5, name: 'Client Name', email: 'email@test.com', accountType: 'SAVINGS', balance: 2000 };

      service.updateClient(5, client).subscribe();

      const req = httpMock.expectOne(`${apiUrl}/5`);
      expect(req.request.body).toEqual(client);
      req.flush(client);
    });
  });

  describe('deleteClient', () => {
    it('should delete a client', () => {
      service.deleteClient(1).subscribe();

      const req = httpMock.expectOne(`${apiUrl}/1`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });

    it('should handle delete error', () => {
      service.deleteClient(1).subscribe(
        () => fail('should have failed'),
        (error) => {
          expect(error.status).toBe(404);
        }
      );

      const req = httpMock.expectOne(`${apiUrl}/1`);
      req.flush('Not Found', { status: 404, statusText: 'Not Found' });
    });

    it('should construct correct delete URL', () => {
      service.deleteClient(123).subscribe();

      const req = httpMock.expectOne(`${apiUrl}/123`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });
});

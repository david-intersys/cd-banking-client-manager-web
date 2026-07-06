import { Client, ACCOUNT_TYPES, AccountType } from './client.model';

describe('Client Model', () => {
  describe('Client Interface', () => {
    it('should create a client with all properties', () => {
      const client: Client = {
        id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        accountType: 'SAVINGS',
        balance: 5000
      };

      expect(client.id).toBe(1);
      expect(client.name).toBe('John Doe');
      expect(client.email).toBe('john@example.com');
      expect(client.accountType).toBe('SAVINGS');
      expect(client.balance).toBe(5000);
    });

    it('should create a client without id', () => {
      const client: Client = {
        name: 'Jane Smith',
        email: 'jane@example.com',
        accountType: 'CHECKING',
        balance: 2500
      };

      expect(client.id).toBeUndefined();
      expect(client.name).toBe('Jane Smith');
    });

    it('should accept SAVINGS account type', () => {
      const client: Client = {
        name: 'Test',
        email: 'test@example.com',
        accountType: 'SAVINGS',
        balance: 0
      };

      expect(client.accountType).toBe('SAVINGS');
    });

    it('should accept CHECKING account type', () => {
      const client: Client = {
        name: 'Test',
        email: 'test@example.com',
        accountType: 'CHECKING',
        balance: 0
      };

      expect(client.accountType).toBe('CHECKING');
    });
  });

  describe('ACCOUNT_TYPES constant', () => {
    it('should be defined', () => {
      expect(ACCOUNT_TYPES).toBeDefined();
    });

    it('should be an array', () => {
      expect(Array.isArray(ACCOUNT_TYPES)).toBe(true);
    });

    it('should contain SAVINGS account type', () => {
      const savings = ACCOUNT_TYPES.find(at => at.value === 'SAVINGS');
      expect(savings).toBeDefined();
      expect(savings?.label).toBe('Savings');
    });

    it('should contain CHECKING account type', () => {
      const checking = ACCOUNT_TYPES.find(at => at.value === 'CHECKING');
      expect(checking).toBeDefined();
      expect(checking?.label).toBe('Checking');
    });

    it('should have exactly two account types', () => {
      expect(ACCOUNT_TYPES.length).toBe(2);
    });

    it('should have correct structure for each account type', () => {
      ACCOUNT_TYPES.forEach(accountType => {
        expect(accountType.value).toBeDefined();
        expect(accountType.label).toBeDefined();
        expect(typeof accountType.value).toBe('string');
        expect(typeof accountType.label).toBe('string');
      });
    });
  });

  describe('AccountType Type', () => {
    it('should accept SAVINGS as AccountType', () => {
      const type: AccountType = 'SAVINGS';
      expect(type).toBe('SAVINGS');
    });

    it('should accept CHECKING as AccountType', () => {
      const type: AccountType = 'CHECKING';
      expect(type).toBe('CHECKING');
    });
  });
});

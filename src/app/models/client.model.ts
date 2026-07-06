export interface Client {
  id?: number;
  name: string;
  email: string;
  accountType: 'SAVINGS' | 'CHECKING';
  balance: number;
}

export type AccountType = 'SAVINGS' | 'CHECKING';

export const ACCOUNT_TYPES: { value: AccountType; label: string }[] = [
  { value: 'SAVINGS', label: 'Savings' },
  { value: 'CHECKING', label: 'Checking' }
];

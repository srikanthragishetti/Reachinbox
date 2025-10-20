export interface EmailDocument {
  id: string;
  accountId: string;
  folder: string;
  subject: string;
  body: string;
  from: string;
  to: string[];
  date: string;
  aiCategory?: 'Interested'|'Meeting Booked'|'Not Interested'|'Spam'|'Out of Office'|'Uncategorized';
  indexedAt?: string;
}

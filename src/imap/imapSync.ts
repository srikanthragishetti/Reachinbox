import { ImapFlow } from 'imapflow';
import dotenv from 'dotenv';
import { simpleParser } from 'mailparser';
import { indexEmail } from '../es/indexer';
import { EmailDocument } from '../types';
dotenv.config();

const client = new ImapFlow({
  host: process.env.IMAP_HOST,
  port: Number(process.env.IMAP_PORT || 993),
  secure: true,
  auth: {
    user: process.env.IMAP_USER!,
    pass: process.env.IMAP_PASS!
  }
});

export async function startImap() {
  console.log('Connecting to IMAP...');
  await client.connect();
  console.log('IMAP connected');

  // Initial sync: open INBOX and fetch recent 30 days
  await initialSync();

  // Listen for new arrivals
  client.on('exists', async (count) => {
    // exists fires on mailbox change; fetch newest UID
    try {
      const mailbox = await client.mailboxOpen('INBOX');
      const seqRange = `${mailbox.exists}:${mailbox.exists}`;
      for await (const msg of client.fetch(seqRange, { source: true })) {
        const parsed = await simpleParser(msg.source);
        const doc: EmailDocument = {
          id: parsed.messageId || `uid-${msg.uid}`,
          accountId: process.env.IMAP_USER!,
          folder: 'INBOX',
          subject: parsed.subject || '',
          body: parsed.text || parsed.html || '',
          from: parsed.from?.text || '',
          to: (parsed.to?.value || []).map(v => v.address || ''),
          date: parsed.date?.toISOString() || new Date().toISOString(),
          aiCategory: 'Uncategorized',
          indexedAt: new Date().toISOString()
        };
        await indexEmail(doc);
      }
    } catch (err) {
      console.error('Error processing exists event', err);
    }
  });

  // Watchdog to keep connection healthy
  setInterval(async () => {
    try {
      if (client.state !== 'Authenticated') {
        console.log('IMAP disconnected, reconnecting...');
        await client.connect();
      } else {
        // imapflow handles IDLE internally
        // console.log('IMAP watchdog tick ok');
      }
    } catch (err) {
      console.error('IMAP watchdog error', err);
    }
  }, 1000 * 60 * 25);
}

async function initialSync() {
  await client.mailboxOpen('INBOX');
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000);
  const uids = await client.search({ since });
  console.log('Initial sync uids count:', uids.length);
  for await (const msg of client.fetch(uids, { source: true })) {
    const parsed = await simpleParser(msg.source);
    const doc: EmailDocument = {
      id: parsed.messageId || `uid-${msg.uid}`,
      accountId: process.env.IMAP_USER!,
      folder: 'INBOX',
      subject: parsed.subject || '',
      body: parsed.text || parsed.html || '',
      from: parsed.from?.text || '',
      to: (parsed.to?.value || []).map(v => v.address || ''),
      date: parsed.date?.toISOString() || new Date().toISOString(),
      aiCategory: 'Uncategorized',
      indexedAt: new Date().toISOString()
    };
    await indexEmail(doc);
  }
}

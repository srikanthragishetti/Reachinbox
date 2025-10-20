import fetch from 'node-fetch';
import dotenv from 'dotenv';
dotenv.config();

export async function triggerInterestedHooks(emailData: any) {
  const slackUrl = process.env.SLACK_WEBHOOK_URL;
  const webhookUrl = process.env.WEBHOOK_SITE_URL;

  if (slackUrl) {
    await fetch(slackUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `*Interested lead*\nFrom: ${emailData.from}\nSubject: ${emailData.subject}`
      })
    });
  }

  if (webhookUrl) {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'InterestedLead', email: emailData })
    });
  }
}

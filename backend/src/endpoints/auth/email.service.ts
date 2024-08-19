import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class EmailService {
  private readonly graphApiUrl = process.env.EMAIL_URL;

  constructor() {}

  async sendEmail(accessToken: string, to: string, subject: string, body: string) {
    const email = {
      message: {
        subject: subject,
        body: {
          contentType: 'Text',
          content: body,
        },
        toRecipients: [
          {
            emailAddress: {
              address: to,
            },
          },
        ],
      },
      saveToSentItems: 'true',
    };

    try {
      const response = await axios.post(`${this.graphApiUrl}/me/sendMail`, email, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error sending email:', error.response ? error.response.data : error.message);
      throw error;
    }
  }
}

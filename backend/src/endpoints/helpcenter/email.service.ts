//
// Copyright (c) 2024 IB Systems GmbH
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
// http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//


import { Injectable } from "@nestjs/common";
import axios from "axios";
import { EmailRequestDto } from "./dto/email.dto";
@Injectable()
export class EmailService {
  private readonly graphApiUrl = process.env.EMAIL_URL;

  constructor() {}

  async sendEmail(
    accessToken: string,
    to: string,
    subject: string,
    body: string,
    attachments?: { filename: string; content: Buffer; cid: string }[]
  ) {
    const email: EmailRequestDto = {
      message: {
        subject: subject,
        body: {
          contentType: "html",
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
      saveToSentItems: "true",
    };

    if (attachments && attachments.length > 0) {
      email.message.attachments = attachments.map((attachment) => ({
        "@odata.type": "#microsoft.graph.fileAttachment",
        contentBytes: attachment.content.toString("base64"),
        contentId: attachment.cid,
        contentType: "image/png",
        name: attachment.filename,
      }));
    }

    try {
      const response = await axios.post(
        `${this.graphApiUrl}/users/info.services@ib-systems.org/sendMail`,
        email,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error(
        "Error sending email:",
        error.response ? error.response.data : error.message
      );
      throw error;
    }
  }
}

import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateHelpcenterDto, GetUserIssuesDto } from './dto/create-helpcenter.dto';
import { UpdateHelpcenterDto } from './dto/update-helpcenter.dto';
import axios from 'axios';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { HelpCenter } from '../schemas/help-center.schema';
import * as fs from "fs";
import * as path from "path";
import { getCompiledTemplate } from "../../utils/email-templates";
import { Configuration, ConfidentialClientApplication } from '@azure/msal-node';
import { EmailService } from './email.service';
import * as moment from 'moment';
import { HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class HelpcenterService {
  private msalClient: ConfidentialClientApplication;
  constructor(
    @InjectModel(HelpCenter.name) 
    private readonly helpCenterModel: Model<HelpCenter>,
    private readonly emailService: EmailService
  ) {
    const config: Configuration = {
      auth: {
        clientId: process.env.CLIENT_ID,
        authority: `https://login.microsoftonline.com/${process.env.TENANT_ID}`,
        clientSecret: process.env.CLIENT_SECRET,
      },
    };

    this.msalClient = new ConfidentialClientApplication(config);
  }
  private readonly jiraUrl = process.env.JIRA_URL;
  private readonly jiraToken = process.env.JIRA_TOKEN;

  private async readImageFile(
    filename: string
  ): Promise<{ buffer: Buffer; base64: string }> {
    const filePath = path.join(process.cwd(), "public", "images", filename);
    try {
      const imageBuffer = await fs.promises.readFile(filePath);
      const base64 = imageBuffer.toString("base64");
      return { buffer: imageBuffer, base64: base64 };
    } catch (error) {
      console.error("Error reading image file:", error);
      throw error;
    }
  }

  async create(data: CreateHelpcenterDto) {
    try {
      const url = `${this.jiraUrl}/issue`;
      const result = {
        "fields": {
          "issuetype": {
            "id": "10007"
          },
          "project": {
            "id": "10012"
          },
          "summary": data.summary,
          "description": typeof data.description == 'string' ? JSON.parse(data.description) : data.description
        }
      }
      console.log('result ',result);
      const headers = {
        Authorization: 'Basic ' + this.jiraToken,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      };
      const response = await axios.post(url, 
        result, 
        { headers }
      );
      if(response.data) {
        try {
          const helpCenterData = new this.helpCenterModel({
            company_id: data.company_id,
            user_email: data.user_email,
            active: true,
            ticket_key: response.data.key,
            due_date: moment().add(48, 'hours').format('DD-MMM-YYYY'),
            ticket_status: data.ticket_status
          })
          const helpCenterResponse = await helpCenterData.save();
          console.log('helpCenterResponse ',helpCenterResponse);
          
          const headerImage = await this.readImageFile("mail_welcome.png");
          const linkedinIcon = await this.readImageFile("linkedin-icon.png");
          const mailIcon = await this.readImageFile("mail-icon.png");
          const logoImage = await this.readImageFile("logo.png");
          let emailBody: string;
          try {
            const template = getCompiledTemplate("create-issue");
            emailBody = template({
              adminName: data.user_name,
              email: data.user_email,
              ticket_id: helpCenterResponse.ticket_key
            });
          } catch (error) {
            if(error.response) {
              throw new HttpException(error.response.data.message, error.response.status);
            } else {
              throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
            }
          }
          const subject = "Created Token For Your Issue";
          const authResult = await this.msalClient.acquireTokenByClientCredential({
             scopes: ['https://graph.microsoft.com/.default'],
           });
    
          const accessToken = authResult.accessToken;
          const mailerResponse = await this.emailService.sendEmail(
            accessToken,
            data.user_email,
            subject,
            emailBody,
            [
              {
                filename: "email_header.png",
                content: headerImage.buffer,
                cid: "header_image",
              },
              {
                filename: "linkedin-icon.png",
                content: linkedinIcon.buffer,
                cid: "linkedin_icon",
              },
              {
                filename: "mail-icon.png",
                content: mailIcon.buffer,
                cid: "mail_icon",
              },
              {
                filename: "logo.png",
                content: logoImage.buffer,
                cid: "logo_image",
              },
            ]
          );
          console.log('mailerResponse ',mailerResponse);

          return {
            status: true,
            success: 201,
            message: "Jira issue created successfully"
          }
        } catch(err) {
          if (err instanceof HttpException) {
            throw err;
          } else if(err.response) {
            throw new HttpException(err.response.data.message, err.response.status);
          } else {
            throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
          }
        }
      }
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async fileUpload(data) {
    try {
      const url = 'https://ib-systems.atlassian.net/upload/createWithFiles?hashAlgorithm=sha1';
      const headers = {
        Authorization: 'Basic ' + this.jiraToken,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      };
      const response = await axios.post(url, 
        data, 
        { headers }
      );
      console.log('response from upload ',response.data);
      return {
        status: true,
        success: 201,
        message: "file Uploaded successfully",
        value: response.data
      }
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async findAll(data: GetUserIssuesDto) {
    try {
      const query = { 
        company_id: data.company_id,
        active: true 
      };

      const tickets = await this.helpCenterModel.find(query);

      // Fetch detailed information for each ticket
      const detailedTickets = await Promise.all(
        tickets.map(async (ticket) => {
          try {
            const detailedInfo = await this.findOne(ticket.ticket_key);
            return {
              ...ticket.toObject(),
              details: detailedInfo
            };
          } catch (error) {
            console.error(`Failed to fetch details for ticket ${ticket.ticket_key}:`, error);
            return ticket.toObject();
          }
        })
      );
      return detailedTickets;
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async findOne(id: string) {
    try {
      const url = `${this.jiraUrl}/issue/${id}`;
      const headers = {
        Authorization: 'Basic ' + this.jiraToken,
        'Content-Type': 'application/json',
      };
      const response = await axios.get(url, {
        headers,
      });
      return response.data;
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async update(id: string, updateHelpcenterDto: any) {
    try {
      const url = `${this.jiraUrl}/issue/${id}`;
      const headers = {
        Authorization: 'Basic ' + this.jiraToken,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      };

      //description provided by the frontend 
      //@this desc. should be match with jira structure, its come from frontend
      const updatePayload = {
        fields: {
          description: updateHelpcenterDto.description,  
        },
      };

      const response = await axios.put(url, updatePayload, { headers });

      if (response.status === 204) {
        const updatedIssue = await this.findOne(id);
        return {
          status: true,
          success: 200,
          message: "Jira issue description updated successfully",
          data: updatedIssue,
        };
      } else {
        throw new HttpException('Unexpected response from Jira API',  HttpStatus.INTERNAL_SERVER_ERROR);
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }


  remove(id: number) {
    return `This action removes a #${id} helpcenter`;
  }
}

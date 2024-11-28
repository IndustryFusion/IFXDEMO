import React, { useState, useEffect, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import { InputTextarea } from "primereact/inputtextarea";
import { Button } from "primereact/button";
import { FileUpload } from "primereact/fileupload";
import { Image } from "primereact/image";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { Toast } from "primereact/toast";
import { useRouter } from "next/router";
import { FiPlus } from "react-icons/fi";
import { FiSearch } from "react-icons/fi";
import { IoRefresh } from "react-icons/io5";
import { IoCalendarOutline } from "react-icons/io5";
import { IoFilter } from "react-icons/io5";
import "@/styles/issue-tickets.css";
import { RootState, AppDispatch } from "@/redux/store";
import { fetchTickets } from "@/redux/issue-tickets/issueTicketsSlice";
import { useDispatch, useSelector } from "react-redux";
import RichContentRenderer from "./render-dialog-content";
import { getAccessGroup } from "@/utility/indexed-db";
import { postFile, updateHelpCenterTicket } from "@/utility/help-center";
import axios from "axios";

interface Ticket {
  _id: string;
  company_id: string;
  active: boolean;
  user_email: string;
  ticket_key: string;
  due_date: string;
  ticket_status: string;
  details?: TicketDetail;
  jiraDetails?: any;
}

interface TicketDetail {
  key: string;
  fields: {
    summary: string;
    status: {
      name: string;
      statusCategory: {
        name: string;
      };
    };
    assignee: {
      displayName: string;
    } | null;
    creator: {
      displayName: string;
    };
    duedate: string | null;
    description: {
      content: Array<{
        content: Array<{
          text: string;
        }>;
      }>;
    };
    attachment: Array<{
      filename: string;
      mimeType: string;
      content: string;
      thumbnail: string;
    }>;
  };
}

const IssueTickets: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { tickets, isLoading, error } = useSelector(
    (state: RootState) => state.issueTickets
  );
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [visible, setVisible] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editedDescription, setEditedDescription] = useState<string>("");
  const [globalFilter, setGlobalFilter] = useState<string>("");
  const [dateAdded, setDateAdded] = useState<Date | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [userName, setUserName] = useState<string | null>(null);

  const toast = useRef<Toast>(null);

  useEffect(() => {
    dispatch(fetchTickets());

    getAccessGroup()
      .then((accessGroup) => {
        if (accessGroup && accessGroup.user_name) {
          setUserName(accessGroup.user_name);
        }
      })
      .catch((error) => {
        console.error("Error fetching user name from IndexedDB:", error);
      });
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: error,
        life: 5000,
      });
    }
  }, [error]);

  const handleRefresh = () => {
    dispatch(fetchTickets());
  };

  const handleAddTicket = () => {
    router.push("/help-center");
  };
  const handleReset = () => {
    setStatusFilter("All");
    setGlobalFilter("");
    setDateAdded(null);
  };

  const onRowClick = (e: { data: Ticket }) => {
    setSelectedTicket(e.data);
    setVisible(true);

    if (e.data.details) {
      const descriptionText = e.data.details.fields.description.content
        .map((paragraph) => paragraph.content.map((text) => text.text).join(""))
        .join("\n");
      setEditedDescription(descriptionText);
    }
  };

  const updateTicket = async () => {
    if (selectedTicket) {
      try {
        //This Is Jira Format of data
        const structuredDescription = editedDescription
          .split("\n")
          .map((line) => {
            if (line.startsWith("http")) {
              // If the line is a URL, format it as a hyperlink.... Only For Links
              return {
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    text: line,
                    marks: [
                      {
                        type: "link",
                        attrs: {
                          href: line,
                        },
                      },
                    ],
                  },
                ],
              };
            } else {
              // Otherwise, treat it as plain text
              return {
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    text: line,
                  },
                ],
              };
            }
          });

        const descriptionJson = {
          type: "doc",
          version: 1,
          content: structuredDescription,
        };

        await updateHelpCenterTicket(selectedTicket.ticket_key, descriptionJson);

        setSelectedTicket((prevTicket) => {
          if (prevTicket && prevTicket.details) {
            return {
              ...prevTicket,
              details: {
                ...prevTicket.details,
                fields: {
                  ...prevTicket.details.fields,
                  description: descriptionJson,
                },
              },
            };
          }
          return prevTicket;
        });

        setIsEditing(false);
        // refresh the tickets after updation
        handleRefresh();
        
        toast.current?.show({
          severity: "success",
          summary: "Success",
          detail: "Ticket description updated successfully",
        });
      } catch (error) {
        console.error("Error updating ticket:", error);
        if (axios.isAxiosError(error) && error.response) {
          toast.current?.show({
            severity: "error",
            summary: "Error",
            detail: error.response?.data.message,
          });
        } else {
          toast.current?.show({
            severity: "error",
            summary: "Error",
            detail: "Failed to update ticket description",
          });
        }
      }
    }
  };

  const onFileSelect = async (event: any) => {
    if (selectedTicket) {
      const file = event.files[0];
      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await postFile(formData);

        if (res?.data) {
          const fileUrl = res?.data;
          setEditedDescription((prev) => `${prev}\n${fileUrl}`);
        }

        toast.current?.show({
          severity: "success",
          summary: "Success",
          detail: "File uploaded successfully",
        });
      } catch (error) {
        console.error("Error uploading file:", error);
        if (axios.isAxiosError(error) && error.response) {
          toast.current?.show({
            severity: "error",
            summary: "Error",
            detail: error.response?.data.message,
          });
        } else {
          toast.current?.show({
            severity: "error",
            summary: "Error",
            detail: "Failed to upload file",
          });
        }
      }
    }
  };

  const renderAttachments = () => {
    const attachmentLinks = editedDescription
      .split("\n")
      .filter((line) => line.startsWith("http"));

    if (attachmentLinks.length === 0) return null;

    return (
      <div className="grid grid-cols-2 gap-4 mt-4">
        {attachmentLinks.map((link, index) => {
          const isImage = /\.(jpeg|jpg|gif|png)$/i.test(link);
          const isPDF = /\.pdf$/i.test(link);

          return (
            <div key={index} className="flex flex-col items-center">
              {isImage ? (
                <Image
                  src={link}
                  alt={`Attachment ${index + 1}`}
                  width="200"
                  preview
                />
              ) : isPDF ? (
                <a href={link} target="_blank" rel="noopener noreferrer">
                  <i className="pi pi-file-pdf text-4xl" />
                </a>
              ) : (
                <a href={link} target="_blank" rel="noopener noreferrer">
                  <i className="pi pi-file text-4xl" />
                </a>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderHeader = () => {
    return (
      <div className="dialog-header">
        <span className="dialog-title">
          Bugfix/{selectedTicket?.ticket_key}
        </span>
        <div className="dialog-header-actions">
          <Button
            icon="pi pi-pencil"
            onClick={() => setIsEditing(!isEditing)}
            className="p-button-text"
          />
          <Button
            icon="pi pi-times"
            onClick={() => setVisible(false)}
            className="p-button-text"
          />
        </div>
      </div>
    );
  };

  const statusOptions = [
    { label: "Ticket Status", value: "All", disabled: true },
    { label: "In Progress", value: "In Progress" },
    { label: "To Do", value: "To Do" },
    { label: "Not Started", value: "Not Started" },
  ];

  const filterTickets = (tickets: Ticket[]) => {
    return tickets.filter((ticket) => {
      const matchesGlobalFilter =
        globalFilter === "" ||
        Object.values(ticket).some((value) =>
          String(value).toLowerCase().includes(globalFilter.toLowerCase())
        ) ||
        (ticket.details &&
          Object.values(ticket.details.fields).some((value) =>
            String(value).toLowerCase().includes(globalFilter.toLowerCase())
          ));

      const matchesDateFilter =
        !dateAdded ||
        new Date(ticket.details?.fields.created || "").toDateString() ===
          dateAdded?.toDateString();

      const matchesStatusFilter =
        statusFilter === "All" || ticket.ticket_status === statusFilter;

      return matchesGlobalFilter && matchesDateFilter && matchesStatusFilter;
    });
  };

  const filteredTickets = filterTickets(tickets);

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div className="issue-tickets-table-container">
      <Toast ref={toast} />
      <div className="issue_tickets_header">
        <h1 className="issue-tickets-header">Tickets</h1>
        <button
          className="issue_ticket_action_btn is_create"
          onClick={handleAddTicket}
        >
          <FiPlus />
          <div>Add ticket</div>
        </button>
      </div>
      <div className="hr_divider"></div>
      <div className="issue-tickets-actions">
        <div className="issue_ticket_filter_field">
          <FiSearch className="issue_ticket_filter_icon" />
          <input
            type="text"
            placeholder="Search tickets"
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
          />
        </div>
        <button className="issue_ticket_action_btn" onClick={handleRefresh}>
          <IoRefresh />
          <div>Refresh</div>
        </button>
        <div className="issue_ticket_filter_field">
          <IoCalendarOutline className="issue_ticket_filter_icon" />
          <Calendar
            value={dateAdded}
            onChange={(e) => setDateAdded(e.value as Date)}
            placeholder="Date Added"
          />
        </div>

        <div className="issue_ticket_filter_field">
          <Dropdown
            value={statusFilter}
            options={statusOptions}
            onChange={(e) => setStatusFilter(e.value)}
            placeholder="Ticket Status"
            className="w-full"
          />
          <IoFilter className="issue_ticket_filter_icon" />
        </div>
        <button className="issue_ticket_action_btn" onClick={handleReset}>
          Reset filters
        </button>
      </div>
      {error && (
        <div className="error-message">
          Error loading tickets. Please try refreshing.
        </div>
      )}
      <div className="issue-tickets-table-wrapper ">
        <DataTable
          value={filteredTickets}
          onRowClick={onRowClick}
          className="issue-tickets-data-table flex-grow"
          paginator
          rows={10}
          rowsPerPageOptions={[5, 10, 20, 50]}
          paginatorPosition="bottom"
        >
          <Column field="user_email" header="User Email" />
          <Column field="ticket_key" header="Issue Key" />
          <Column field="details.fields.summary" header="Issue Title" />
          <Column field="due_date" header="Due Date" />
          <Column
            field="details.fields.created"
            header="Created Date"
            body={(rowData) =>
              rowData.details &&
              rowData.details.fields &&
              rowData.details.fields.created
                ? new Date(rowData.details.fields.created)
                    .toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                    .replace(/\s/g, "-")
                : "Invalid Date"
            }
          />
          <Column
            field="details.fields.updated"
            header="Updated Date"
            body={(rowData) =>
              rowData.details &&
              rowData.details.fields &&
              rowData.details.fields.created
                ? new Date(rowData.details.fields.created)
                    .toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                    .replace(/\s/g, "-")
                : "Invalid Date"
            }
          />
          <Column field="ticket_status" header="Status" />
        </DataTable>
      </div>

      <Dialog
        visible={visible}
        style={{ width: "65vw" }}
        onHide={() => setVisible(false)}
        className="custom-dialog"
        header={renderHeader}
        closable={false}
      >
        {selectedTicket && selectedTicket.details && (
          <div
            className="dialog-content"
            style={{ maxHeight: "500px", overflowY: "auto" }}
          >
            <h2 className="ticket-title">
              {selectedTicket.details.fields.summary}
            </h2>
            <div className="ticket_dialog_grid">
              <div className="dialog_content">
                <div className="dialog-description">
                  <span className="field-label">Description</span>
                  {isEditing ? (
                    <div>
                      <InputTextarea
                        value={editedDescription}
                        onChange={(e) => setEditedDescription(e.target.value)}
                        rows={5}
                        className="full-width"
                      />
                      <div className="links-preview">
                        {editedDescription.split("\n").map((line, index) =>
                          line.startsWith("http") ? (
                            <div key={index}>
                              <a
                                href={line}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {line}
                              </a>
                            </div>
                          ) : null
                        )}
                      </div>
                    </div>
                  ) : (
                    <RichContentRenderer
                      content={selectedTicket.details.fields.description}
                    />
                  )}
                </div>
                <div className="dialog-attachments">
                  <span className="field-label">Attachments</span>
                  {renderAttachments()}
                </div>
                {isEditing && (
                  <div className="dialog-actions">
                    <FileUpload
                      mode="basic"
                      name="file"
                      accept="image/*"
                      maxFileSize={1000000}
                      onSelect={(e) => onFileSelect(e)}
                      className="p-button-raised"
                      chooseOptions={{
                        style: {
                          backgroundColor: "black",
                          borderColor: "black",
                          width: "100%",
                        },
                      }}
                    />

                    <Button
                      label="Save Changes"
                      onClick={updateTicket}
                      className="p-button-raised"
                      style={{
                        backgroundColor: "black",
                        borderColor: "black",
                        width: "100%",
                      }}
                    />
                  </div>
                )}
              </div>
              <div className="dialog-info">
                <div className="issue_ticket_dialog_card">
                  <div className="dialog-field">
                    <span className="field-label">Status:</span>
                    <span className="field-value">
                      {selectedTicket.ticket_status}
                    </span>
                  </div>
                  <div className="dialog-field">
                    <span className="field-label">Assignee:</span>
                    <span className="field-value">
                      {selectedTicket.details.fields.creator
                        ? selectedTicket.details.fields.creator.displayName
                        : "Unassigned"}
                    </span>
                  </div>
                  <div className="dialog-field">
                    <span className="field-label">Due date:</span>
                    <span className="field-value">
                      {selectedTicket.due_date || "Not set"}
                    </span>
                  </div>
                  <div className="dialog-field">
                    <span className="field-label">Created By:</span>
                    <span className="field-value">
                      {userName ||
                        selectedTicket.details.fields.creator.displayName}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
};

export default IssueTickets;

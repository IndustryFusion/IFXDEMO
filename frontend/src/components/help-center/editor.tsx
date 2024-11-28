import React, { useState, useEffect, useRef, useCallback } from "react";
import { css, cx } from "@emotion/css";
import dynamic from "next/dynamic";
const Editor = dynamic(
  () => import("@atlaskit/editor-core").then((mod) => mod.Editor),
  { ssr: false }
);
import type { EditorView } from "@atlaskit/editor-prosemirror/view";
import { Node } from "@atlaskit/editor-prosemirror/model";
import { getMockTaskDecisionResource } from "@atlaskit/util-data-test/task-decision-story-data";
import { JSONTransformer } from "@atlaskit/editor-json-transformer";
import { FileUpload } from "primereact/fileupload";
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import "@/styles/help-center.css";
import { Message } from "primereact/message";
import axios from "axios";

const containerStyle = css({
  ".css-85slrt .js-text-format-wrap .assistive": {
    display: "none",
  },
  ".css-1us45sh .assistive": {
    display: "none",
  },
});

const API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL;
const HelpCenterEditor: React.FC<any> = ({ setOutput }) => {
  const defaultContent = JSON.stringify({
    version: 1,
    type: "doc",
    content: [],
  });
  const [lastSavedContent, setLastSavedContent] =
    useState<string>(defaultContent);
  const [currentContent, setCurrentContent] = useState<string>(defaultContent);
  const [fileUploadKey, setFileUploadKey] = useState(0);
  const transformer = new JSONTransformer();
  const toast = useRef<Toast>(null);
  const editorViewRef = useRef<EditorView | null>(null);
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const [isSaveDisabled, setIsSaveDisabled] = useState<boolean>(true); 
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);

  const handleChangeInTheEditor = (editorView: EditorView) => {
    const transformedOutput = JSON.stringify(
      transformer.encode(editorView.state.doc),
      null,
      2
    );
    setCurrentContent(transformedOutput);
    setOutput(transformedOutput);

    // Update isSaveDisabled to hide/show Save button based on content
    setIsSaveDisabled(editorView.state.doc.textContent.trim() === "");
    setShowSaveSuccess(false); // Hide success message when content changes

  };

  const handleSave = () => {
    setLastSavedContent(currentContent);
    showToast(
      toast,
      "success",
      "Description Saved",
      "Description saved successfully"
    );

    setIsSaveDisabled(true); 
    setShowSaveSuccess(true); 
  };

  const handleCancel = (e: React.MouseEvent) => {
    e.preventDefault(); 
    const editorView = editorViewRef.current;
    if (editorView) {
      try {
        // Create an empty document
        const emptyDocument = {
          type: "doc",
          content: [{ type: "paragraph" }], // Add an empty paragraph to ensure valid document structure
        };
        // Convert the empty document to a ProseMirror Node
        const node = Node.fromJSON(editorView.state.schema, emptyDocument);
        const transaction = editorView.state.tr.replaceWith(
          0,
          editorView.state.doc.content.size,
          node
        );
        console.log("transaction",transaction)
        // Dispatch the transaction to clear the content
        editorView.dispatch(transaction);
        handleChangeInTheEditor(editorView); // Update the state after clearing
        setIsSaveDisabled(true); // Disable the Save button
        setShowSaveSuccess(false); 
      } catch (error) {
        console.error("Error clearing editor:", error);
      }
    }
  };
  const handleUpload = async (file: any) => {
    try {
      const formFileData = new FormData();
      formFileData.append("file", file);

      const response = await fetch(API_URL + "/file", {
        method: "POST",
        body: formFileData,
      });
      console.log("after response ", response);
      
      let newContent;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const result = await response.json();
        const url = result.url;
        newContent = {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: url,
              marks: [
                {
                  type: "link",
                  attrs: {
                    href: url,
                  },
                },
              ],
            },
          ],
        };
      } else {
        const text = await response.text();
        newContent = {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: text,
              marks: [
                {
                  type: "link",
                  attrs: {
                    href: text,
                  },
                },
              ],
            },
          ],
        };
      }
      const parsedContent = JSON.parse(currentContent);
      const afterUpload = {
        ...parsedContent,
        content: [...parsedContent.content, newContent],
      };
      setOutput(JSON.stringify(afterUpload));
      setCurrentContent(JSON.stringify(afterUpload));

      if (editorViewRef.current) {
        const editorView = editorViewRef.current;
        const node = Node.fromJSON(editorView.state.schema, afterUpload);
        const transaction = editorView.state.tr.replaceWith(
          0,
          editorView.state.doc.content.size,
          node.content
        );
        editorView.dispatch(transaction);
      }

      setFileUploadKey((prev) => prev + 1);
      showToast(toast, "success", "File Upload", "File uploaded successfully");
    } catch (error: any) {
      console.error("Error uploading file:", error);
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Error uploading file");
      }
    }
  };

  const initializeEditorContent = useCallback((editorActions: any) => {
    editorViewRef.current = editorActions.editorView;

    // if (editorView) {
    //     const parsedDocument = JSON.parse(defaultContent);
    //     const node = Node.fromJSON(editorView.state.schema, parsedDocument);
    //     const transaction = editorView.state.tr.replaceWith(
    //         0,
    //         editorView.state.doc.content.size,
    //         node.content
    //     );
    //     editorView.dispatch(transaction);
    //     handleChangeInTheEditor(editorView);
    // }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setCurrentContent(defaultContent);
      setLastSavedContent(defaultContent);
    }
    // const timer = setTimeout(() => {
    //     if (editorContainerRef.current) {
    //         const editorView = (editorContainerRef.current as any).editorView;
    //         if (editorView) {
    //             editorViewRef.current = editorView;
    //         }
    //     }
    // }, 6000);

    // return () => clearTimeout(timer);
  }, []);

  return (
    <div className={cx(containerStyle)} ref={editorContainerRef}>
      <Toast ref={toast} />
      <Editor
        appearance="comment"
        allowRule={true}
        allowTables={true}
        allowBorderMark={true}
        onChange={handleChangeInTheEditor}
        taskDecisionProvider={Promise.resolve(getMockTaskDecisionResource())} // need to check usage
        // commented  the onSave and onCancel because Jira Editor does not Support
        // the enable and disable onSave when the editor is Empty, Created Our own Custom Button which supports our requiremnts

        // onSave={!isSaveDisabled ? handleSave : undefined} 
        // onCancel={handleCancel}

        onEditorReady={initializeEditorContent}
      />
      {showSaveSuccess && (
        <Message 
          severity="success" 
          text="Description saved successfully. Please click on the 'Create Ticket' button on the top right side to submit your issue." 
          style={{ margin: '1rem 0' }}
        />
      )}
      <div className="flex align-items-center mt-2 gap-3">
        <Button 
          label="Save" 
          onClick={handleSave} 
          className="help_center_action_btn is_save" 
          disabled={isSaveDisabled}
        />
        <button className="help_center_action_btn" onClick={handleCancel}>
          Cancel
        </button>
      </div>
      <FileUpload
        key={fileUploadKey}
        name="demo[]"
        mode="basic"
        accept=".xlsx,.csv,.xls,.png,.jpg"
        maxFileSize={1000000}
        onSelect={(e) => handleUpload(e.files[0])}
        className="p-inputtext-lg"
        style={{ background: "", width: "100%", marginTop: "1%" }}
        chooseLabel="Upload Image/File"
        auto
      />
    </div>
  );
};

export default HelpCenterEditor;

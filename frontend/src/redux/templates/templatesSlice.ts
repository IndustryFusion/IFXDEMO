//
// Copyright (c) 2024 IB Systems GmbH
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//   http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//

import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { getMongoTemplateByTitle, getMongoTemplates, getModelCreationCustomProperties, getH1Templates } from "@/utility/templates";
import { getAccessGroup } from "@/utility/indexed-db";
interface Template {
  id: any;
  title: any;
  description: string;
  templateId: string;
  parsedData: any;
  fullPath: string;
}

interface TemplatesState {
  templates: Template[];
  status: string;
  error: string | null;
}

const initialState: TemplatesState = {
  templates: [],
  status: "loading",
  error: null,
};

interface TemplateWithParsedData {
  id: string;
  title: string;
  parsedData: ParsedTemplateData;
}

interface ParsedTemplateData {
  $schema: string;
  $id: string;
  title: string;
  description: string;
  type: string;
  required: string[];
  properties: Record<string, any>;
}
export const fetchTemplates = createAsyncThunk(
  "templates/fetchTemplates",
  async () => {
    try {
      // Fetch the list of templates
      const listResponse = await getH1Templates();
      const templateList = listResponse?.data;
      const detailedTemplatesById = templateList.reduce((acc, template) => {
        acc[template.id] = {
          id: template.id,
          title: template.title,
          description: template.description,
          templateId: template.templateId,
          parsedData: null,
          fullPath: template.fullPath
        };
        return acc;
      }, {} as Record<string, TemplateWithParsedData>);

      return detailedTemplatesById;
    } catch (error) {
      throw error;
    }
  }
);

const templatesSlice = createSlice({
  name: "templates",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTemplates.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchTemplates.fulfilled,
        (state, action: PayloadAction<Record<string, Template>>) => {
          state.status = "succeeded";
          state.templates = Object.values(action.payload);
        }
      )
      .addCase(fetchTemplates.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Something went wrong";
      })
  },
});

export default templatesSlice.reducer;

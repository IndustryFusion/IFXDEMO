import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { getAllTemplatesByLeafType } from "@/utility/templates";
import { buildTreeFromPathsForProduct } from "@/components/template-side-bar/template-model-object-tree";
import { buildTreeFromPathsForDrafts } from "@/components/render-field/product-draft-tree";
import { getModelDraftTypes, getAssetDraftTypes } from "@/utility/product-drafts";
import { getModelObjectTypes } from "@/utility/asset-series";
import { getCompanyIfricId } from "@/utility/asset";

interface TreeDataState {
  modelDraftsTree: Record<string,any>[];
  productDraftsTree: Record<string,any>[],
  productCreateTree: Record<string,any>[]
}

const initialState: TreeDataState = {
  modelDraftsTree: [],
  productDraftsTree: [],
  productCreateTree: []
};

export const createTreeData = createAsyncThunk(
  "treeData/createTreeData",
  async ({ source, modelDrafts, assetDrafts, modelObjects }: {
    source: string,
    modelDrafts: any[],
    assetDrafts: any[],
    modelObjects: any[]
  }) => {
    let data = [];
    const fetchTemplates = async (source: string) => {
      try {
        const companyIfricId = await getCompanyIfricId();
        if(source === 'createProductDraft') {
          data = await getAssetDraftTypes(companyIfricId);
        } else if(source === "createModelDraft") {
          data = await getModelDraftTypes(companyIfricId);
        } else {
          data = await getModelObjectTypes(companyIfricId);
        }
        
        const allTemplates = await getAllTemplatesByLeafType(data); 

        return allTemplates?.data ?? []; 
      } catch (error) {
        console.error("Error fetching templates:", error);
      }
    };
    
    const templates = await fetchTemplates(source);
    if(source === 'createProductDraft' || source === "createModelDraft") {
      const result = buildTreeFromPathsForDrafts(templates, source === 'createProductDraft' ? assetDrafts : modelDrafts);
      return { source, treeData: result };
    } else {
      const result = buildTreeFromPathsForProduct(templates, modelObjects);
      return { source, treeData: result };
    }
  }
);

const treeDataSlice = createSlice({
  name: "treeData",
  initialState,
  reducers: {
    updateModelDraftTree: (state, action) => {
      state.modelDraftsTree = action.payload;
    },
    updateProductDraftTree: (state, action) => {
      state.productDraftsTree = action.payload;
    },
    updateProductCreateTree: (state, action) => {
      state.productCreateTree = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(
        createTreeData.fulfilled,
        (state, action: PayloadAction<Record<string, unknown>[]>) => {
          if(action.payload.source === "createProductDraft") {
            state.productDraftsTree = action.payload.treeData;
          } else if(action.payload.source === "createModelDraft") {
             state.modelDraftsTree = action.payload.treeData;
          } else {
            state.productCreateTree = action.payload.treeData;
          }
        }
      )
      .addCase(createTreeData.rejected, (state, action) => {
       return initialState;
      })
  },
});

export const { updateModelDraftTree, updateProductDraftTree, updateProductCreateTree } = treeDataSlice.actions;
export default treeDataSlice.reducer;
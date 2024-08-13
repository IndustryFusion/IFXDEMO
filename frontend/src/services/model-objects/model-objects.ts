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

import moment from "moment";
import { ModelObject, Template } from "@/interfaces/model-objects";

export const formatDateTime = (): string => {
  return moment().format("DD.MM.YYYY HH:mm:ss");
};

export const prefillFormWithModelObject = (
  modelObject: ModelObject,
  templates: Template[],
  setSelectedModelObject: (modelObject: ModelObject) => void,
  setModelObjectName: (name: string) => void,
  setModelObjecType: (type: string) => void,
  setFormData: (data: Record<string, any>) => void,
  setExpandedTemplateId: (id: string) => void
): void => {
  setSelectedModelObject(modelObject);
  setModelObjectName(modelObject.modelName);
  setModelObjecType(modelObject.type);
  setFormData(modelObject.properties);

  const template = templates.find((t) => t.type === modelObject.type);
  if (template) {
    setExpandedTemplateId(template.id);
  }
};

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

import * as fs from "fs";
import * as path from "path";
import * as Handlebars from "handlebars";

export function getCompiledTemplate(
  templateName: string
): HandlebarsTemplateDelegate {
  const templatePath = path.join(
    process.cwd(),
    "src",
    "email-templates",
    `${templateName}.html`
  );
  try {
    const templateSource = fs.readFileSync(templatePath, "utf-8");
    return Handlebars.compile(templateSource);
  } catch (error) {
    console.error("Error reading template file:", error);
    throw error;
  }
}

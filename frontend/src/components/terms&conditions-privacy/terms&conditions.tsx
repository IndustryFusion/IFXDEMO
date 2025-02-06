//
// Copyright (c) 2024 IB Systems GmbH
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//    http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//

import React from 'react';
import { Panel } from 'primereact/panel';
import Link from "next/link"
import "@/styles/terms&conditions&privacy.css";

const TermsAndConditions: React.FC = () => {
  return (
    <div className="terms-and-conditions p-4">
      <Link href="/auth/register" passHref>
        <img
          src="/sidebar/logo_expanded.svg"
          alt="Ifric logo"
          height="30"
          width="126"
        />
      </Link>
      <h1 className="auth_title">Terms and Conditions</h1>

      <Panel header="1. Introduction" toggleable className="mb-3 ">
        <p className="line-height-3">Welcome to IFRIC.org! By using our application, you agree to comply with and be bound by the following Terms and Conditions. Please review them carefully. If you do not agree to these terms, you should not use our services.</p>
      </Panel>

      <Panel header="2. Definitions" toggleable className="mb-3">
        <ul className="list-disc pl-4">
          <li><strong>"Application"</strong> refers to the software provided by IFRIC UG for recording company data.</li>
          <li><strong>"User"</strong> refers to any individual or entity using the application.</li>
          <li><strong>"Data"</strong> refers to any information submitted by the user, including but not limited to company name, registration number, address, country, admin name, position, email, company size, and category.</li>
        </ul>
      </Panel>

      <Panel header="3. Eligibility" toggleable className="mb-3">
        <p className="line-height-3">You must be at least 18 years old and have the legal authority to enter these Terms and Conditions on behalf of yourself or the organization you represent.</p>
      </Panel>

      <Panel header="4. User Responsibilities" toggleable className="mb-3">
        <p className="line-height-3">As a user of our application, you agree to:</p>
        <ul className="list-disc pl-4">
          <li>Provide accurate and truthful information.</li>
          <li>Update your information as necessary to ensure it remains current.</li>
          <li>Use the application in compliance with all applicable laws and regulations.</li>
          <li>Keep your login credentials secure and not share them with others.</li>
        </ul>
      </Panel>

      <Panel header="5. Acceptable Use" toggleable className="mb-3">
        <p className="line-height-3">You agree not to:</p>
        <ul className="list-disc pl-4">
          <li>Use the application for any unlawful or unauthorized purposes.</li>
          <li>Attempt to gain unauthorized access to our systems or networks.</li>
          <li>Interfere with or disrupt the operation of the application.</li>
          <li>Use the application to transmit harmful, offensive, or illegal content.</li>
        </ul>
      </Panel>

      <Panel header="6. Data Collection and Privacy" toggleable className="mb-3">
        <p className="line-height-3">Our collection and use of personal data are governed by our Privacy Policy. By using the application, you consent to our collection, use, and sharing of your data as described in the Privacy Policy.</p>
      </Panel>

      <Panel header="7. Intellectual Property" toggleable className="mb-3">
        <p className="line-height-3">All content, trademarks, logos, and other intellectual property within the application are owned by IFRIC UG or its licensors. You are granted a limited, non-exclusive, non-transferable license to use the application for your internal business purposes only.</p>
      </Panel>

      <Panel header="8. Limitation of Liability" toggleable className="mb-3">
        <p className="line-height-3">To the maximum extent permitted by law, IFRIC UG shall not be liable for any direct, indirect, incidental, special, or consequential damages resulting from your use of the application. This includes, but is not limited to, any errors, inaccuracies, or interruptions in service.</p>
      </Panel>

      <Panel header="9. Indemnification" toggleable className="mb-3">
        <p className="line-height-3">You agree to indemnify and hold harmless IFRIC UG and its affiliates from any claims, losses, liabilities, damages, and expenses, including legal fees, arising out of your use of the application or violation of these Terms and Conditions.</p>
      </Panel>

      <Panel header="10. Modifications to the Terms" toggleable className="mb-3">
        <p className="line-height-3">IFRIC UG reserves the right to modify these Terms and Conditions at any time. Any changes will be posted on our website or within the application. Your continued use of the application after any such changes constitutes your acceptance of the new Terms and Conditions.</p>
      </Panel>

      <Panel header="11. Termination" toggleable className="mb-3">
        <p className="line-height-3">IFRIC UG may terminate or suspend your access to the application at any time, with or without cause, without notice or liability. Upon termination, your right to use the application will immediately cease.</p>
      </Panel>

      <Panel header="12. Governing Law" toggleable className="mb-3">
        <p className="line-height-3">These Terms and Conditions are governed by and construed in accordance with the laws of Germany, without regard to its conflict of law principles. Any legal action or proceeding arising under these Terms and Conditions will be brought exclusively in the courts located in Memmingen, Germany.</p>
      </Panel>

      <Panel header="13. Entire Agreement" toggleable className="mb-3">
        <p className="line-height-3">These Terms and Conditions, along with our Privacy Policy, constitute the entire agreement between you and IFRIC UG regarding the use of the application and supersede any prior agreements.</p>
      </Panel>

      <Panel header="14. Contact Information" toggleable className="mb-3">
        <p className="line-height-3">If you have any questions about these Terms and Conditions, please contact us at:</p>
        <ul className="list-none p-0">
          <li><strong>Address:</strong> Messerschmittstraße 10, 86825, Bad Wörishofen</li>
          <li><strong>Email:</strong> <a href="mailto:info@ifric.org" className="text-blue-500 hover:underline">info@ifric.org</a></li>
          <li><strong>Phone:</strong> <a href="tel:+4982479629405" className="text-blue-500 hover:underline">+4982479629405</a></li>
        </ul>
      </Panel>
    </div>
  );
};

export default TermsAndConditions;

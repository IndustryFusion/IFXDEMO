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

import { useRef, useEffect } from "react";
import { DotType } from "qr-code-styling";
const UseQrCode = (
  link: string,
  dotsColor: string,
  backgroundColor: string,
  markerBorderColor: string,
  markerCenterColor: string,
  style: DotType,
  size: number,
  logoPath: string
) => {
  const qrCodeRef = useRef<HTMLDivElement>(null);
  const qrCode = useRef<any>(null);

  useEffect(() => {
    const loadQrCodeStyling = async () => {
      const QRCodeStyling = (await import("qr-code-styling")).default;

      if (!qrCodeRef.current) return;

      if (!qrCode.current) {
        qrCode.current = new QRCodeStyling({
          width: size,
          height: size,
          type: "svg",
          data: link,
          image: logoPath,
          dotsOptions: { color: dotsColor, type: style },
          backgroundOptions: { color: backgroundColor },
          cornersSquareOptions: { color: markerBorderColor },
          cornersDotOptions: { color: markerCenterColor },
          imageOptions: {
            crossOrigin: "anonymous",
            margin: 10,
          },
        });
        qrCode.current.append(qrCodeRef.current);
      } else {
        qrCode.current.update({
          data: link,
          image: logoPath,
          dotsOptions: { color: dotsColor, type: style },
          backgroundOptions: { color: backgroundColor },
          cornersSquareOptions: { color: markerBorderColor },
          cornersDotOptions: { color: markerCenterColor },
        });
      }
    };

    loadQrCodeStyling();
  }, [link, dotsColor, backgroundColor, markerBorderColor, markerCenterColor, style, size, logoPath]);

  return qrCodeRef;
};

export default UseQrCode;
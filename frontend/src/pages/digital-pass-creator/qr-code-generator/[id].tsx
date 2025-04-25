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


import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import QrCodeCreator from "../../../components/digital-product-pass/digital-product-pass-creator";
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import Navbar from '@/components/navbar';
import Sidebar from '@/components/sidebar';

const DigitalPassPort: React.FC = () => {
  const router = useRouter();
  const [assetId, setAssetId] = useState<string | null>(null);
  const [isSidebarExpand, setSidebarExpand] = useState(true);

  useEffect(() => {
    if (router.isReady) {
      const { id } = router.query;
      if (id && typeof id === 'string') {
        setAssetId(id);
      }
    }
  }, [router.isReady, router.query]);
  return (
    <div className="flex">
    <div className={isSidebarExpand ? "sidebar-container" : "collapse-sidebar"}>
      <Sidebar isOpen={isSidebarExpand} setIsOpen={setSidebarExpand} />
    </div>
    <div className={isSidebarExpand ? "edit-container" : "  edit-container-collpase"} 
    style={{width:"100%"}}>
      <Navbar 
        navHeader="Edit QR Code"
      />
      <div className="qr-create-container ">
      {assetId ? <QrCodeCreator responseId={assetId} /> : <p>Loading...</p>}
      </div>
    </div>
  </div>
  );
};

export async function getServerSideProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, [
        'header',
        'button',
        'placeholder',
        'asset',
        'navigation'
      ])),
    },
  }
}
export default DigitalPassPort;

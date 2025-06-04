import type { GetServerSideProps, NextPage } from 'next';
import React from 'react';
const ViewModelPDT = dynamic(() =>
  import('@/components/pdt-form').then(mod => mod.ViewModelPDT),
  { ssr: false }
);

import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import '@/styles/pdt-form/index.css'
import dynamic from 'next/dynamic';
import Sidebar from '@/components/sidebar';
import Navbar from '@/components/navbar';

const ModelObjectViewPage: NextPage = () => (
  <div className="flex">
    <Sidebar />
    <div className="main_content_wrapper">
      <div className="navbar_wrapper">
        <Navbar navHeader='Product Model View' />
        <div className='pdt-model-main-container'>
          <ViewModelPDT />
        </div>
      </div>
    </div>
  </div>
);


export async function getServerSideProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, [
        "header",
        "button",
        "placeholder",
        "asset",
        "navigation",
        "settings",
        "series",
        "overview",
        "product-model","ui-guide-custom-tooltip"
      ])),
    },
  };
}


export default ModelObjectViewPage;
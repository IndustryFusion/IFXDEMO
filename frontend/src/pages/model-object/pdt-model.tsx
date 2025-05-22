import type { GetServerSideProps, NextPage } from 'next';
import React from 'react';
const CreateModelPDT = dynamic(() => import('@/components/pdt-form'), {
  ssr: false,
});

import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import '@/styles/pdt-form/index.css'
import dynamic from 'next/dynamic';

const ModelObjectCreatePage: NextPage = () => (
  <div className="model-page-scroll-container">
    <CreateModelPDT />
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


export default ModelObjectCreatePage;

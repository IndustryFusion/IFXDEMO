import type { NextPage } from 'next';
import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import dynamic from 'next/dynamic';
import "@/styles/pdt-form/index.css"
const ViewPDTForm = dynamic(
  import('@/components/pdt-create-form').then(mod => mod.ViewPDTForm),
    { ssr: false }
  );
const ViewPDTPage: NextPage = () => (
  <div className='pdt-model-main-container'>
    <ViewPDTForm />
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


export default ViewPDTPage;

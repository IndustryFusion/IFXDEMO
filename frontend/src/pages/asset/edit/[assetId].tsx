import type { NextPage } from 'next';
import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import dynamic from 'next/dynamic';
import "@/styles/pdt-form/index.css"
const EditPDTForm = dynamic(
  import('@/components/pdt-create-form').then(mod => mod.EditPDTForm),
    { ssr: false }
  );
const EditPDTPage: NextPage = () => (
  <div className='pdt-model-main-container'>
    <EditPDTForm />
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


export default EditPDTPage;

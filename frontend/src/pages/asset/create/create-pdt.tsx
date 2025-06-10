import type { GetServerSideProps, NextPage } from 'next';
import React from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import dynamic from 'next/dynamic';
import "@/styles/pdt-form/index.css"
import '@/styles/pdt-form/index.css';
const CreatePDTForm = dynamic(
  import('@/components/pdt-form').then(mod => mod.CreatePDTForm),
    { ssr: false }
  );
const CreatePDTPage: NextPage = () => (
  <div className='pdt-model-main-container'>
    <CreatePDTForm />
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


export default CreatePDTPage;

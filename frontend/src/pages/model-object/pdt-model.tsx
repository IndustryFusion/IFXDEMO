import type { GetServerSideProps, NextPage } from 'next';
import React from 'react';
import CreateModelPDT from '@/components/pdt-form';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

const ModelObjectCreatePage: NextPage = () => <CreateModelPDT />;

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

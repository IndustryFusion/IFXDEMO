

import React from 'react';
import CreateModelPDT from '@/components/pdt-form';
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

export async function getServerSideProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, [
        'button', 'asset', 'overview', 'product-model',
      ])),
    },
  };
}

export default CreateModelPDT;

import React, { useState } from "react";
import { NextPage } from "next";
import Head from "next/head";
import IssueTickets from "@/components/help-center/issue-tickets";
import { PrimeReactProvider } from "primereact/api";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";
import Footer from "@/components/footer";
import "@/styles/issue-tickets.css";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

const IssueTicketsPage: NextPage = () => {
  return (
    <>
      <Head>
        <title>Issue Tickets</title>
      </Head>
      <PrimeReactProvider>
        <div className="issue-tickets-container">
                <div className="issue-tickets-wrapper">
                  <IssueTickets />
          {/* <Footer /> */}
        </div>
        </div>
      </PrimeReactProvider>
    </>
  );
};

export async function getStaticProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, [
        "issue-tickets",
        "navigation",
        "settings"
    ])),
    },
  };
}

export default IssueTicketsPage;

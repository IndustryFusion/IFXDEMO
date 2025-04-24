import React, { useState } from "react";
import { NextPage } from "next";
import Head from "next/head";
import IssueTickets from "@/components/help-center/issue-tickets";
import { PrimeReactProvider } from "primereact/api";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";
import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";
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
          <div className="issue-tickets-content">
            <Sidebar />
            <div className="main_content_wrapper">
              <div className="navbar_wrapper">
              <Navbar navHeader="Issue Tickets" />
              </div>
              <div className="issue-tickets-main-content">
                <div className="issue-tickets-wrapper">
                  <IssueTickets />
                </div>
              </div>
            </div>
          </div>
          <Footer />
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

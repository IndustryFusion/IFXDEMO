//
// Copyright (c) 2024 IB Systems GmbH
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//    http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//

import AuthHeader from "@/components/auth/auth-header";
import LoginForm from "@/components/auth/login-form";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import Link from "next/link";
import { useTranslation } from "next-i18next";
import "../../styles/auth-global.css";
import IndustryFusionDialog from "@/components/auth/new-user-dialog";
import { Toast } from "primereact/toast";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getAccessGroupData} from "@/utility/auth";
import { storeAccessGroup } from "@/utility/indexed-db";
import { useRouter } from "next/router";
import axios from "axios";
interface UserData {
  from: string;
  isNewUser: boolean;
  companyIfricId: string;
}
function LoginPage() {
  const { t } = useTranslation("login");
  const params = useSearchParams();
  const router = useRouter();    ;                  
  const [showIfricDialog, setShowIfricDialog] = useState<boolean>(false);
  const [userData, setUserData] = useState<UserData>({
    from: '',
    isNewUser: false,
    companyIfricId: ''
  });
  const toast = useRef<Toast>(null);
  const ifxSuiteUrl = process.env.NEXT_PUBLIC_IFX_SUITE_FRONTEND_URL;

  const getParam = (key: string) => {
    const viaHook = params?.get?.(key);
    if (viaHook !== null && viaHook !== undefined) return viaHook;
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get(key);
    }
    return null;
  };
  const token = getParam("token") || ""; 
  const setIndexedDb = async (token: string) => {
    try {
      // fetch access data and store in indexed db and route to asset-overview.
      await getAccessGroupData(token);
      router.push('/dashboard');
    } catch (error: any) {
      console.log("error inside page ",error);
      if (axios.isAxiosError(error)) {
        if (error?.response && error?.response?.status === 401) {
          window.location.href = `${ifxSuiteUrl}/home`;   
        } else {
          console.error("Error response:", error.response?.data.message);
        
        }
      } else {
        console.error("Error:", error);
   
      }
    }
  }


  useEffect(() => {
    if (!params) return;
    if (token) {         
    setIndexedDb(token)
    }
    const from = getParam("from") || "";
    const user = getParam("user");

    const companyIfricId = getParam("companyIfricId") || "";
    if (from === "ifric" && user === "new" && companyIfricId) {
      setUserData({
        from,
        isNewUser: true,
        companyIfricId
      });
      setShowIfricDialog(true);
    }
  }, [params,token,router]);

  const showSuccessToast = () => {
    toast.current?.show({
      severity: 'success',
      summary: t('successTitle'),
      detail: t('successMessage'),
      life: 3000,
      className: 'custom-toast'
    });
  };

  const showErrorToast = () => {
    toast.current?.show({
      severity: 'error',
      summary: t('errorTitle'),
      detail: t('errorMessage'),
      life: 3000,
      className: 'custom-toast'
    });
  };


  const headerText =(
      <div>{t("new_to_ifric")}{" "}<Link href="https://platform.ifric.org/auth/register">{t("create_account")}</Link></div>
  )

  return (
    <div className="auth_section">
      <AuthHeader headerText={headerText}/>
      <LoginForm />
       {showIfricDialog && (
        <IndustryFusionDialog 
          visible={showIfricDialog}
          onHide={() => setShowIfricDialog(false)}
          companyIfricId={userData.companyIfricId}
          onShowSuccessToast={showSuccessToast}
          onShowErrorToast={showErrorToast}
        />
      )}
    </div>);
}

export async function getStaticProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ["login"])),
    },
  };
}

export default LoginPage;

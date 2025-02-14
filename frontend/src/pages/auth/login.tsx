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

import LoginForm from "@/components/auth/login-form";
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import IndustryFusionDialog from "@/components/auth/new-user-dialog";
import { Toast } from "primereact/toast";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

interface UserData {
  from: string;
  isNewUser: boolean;
  companyIfricId: string;
}

function LoginPage() {
  const params = useSearchParams();
  const [showIfricDialog, setShowIfricDialog] = useState<boolean>(false);
  const [userData, setUserData] = useState<UserData>({
    from: '',
    isNewUser: false,
    companyIfricId: ''
  });
  const toast = useRef<Toast>(null);
  const { t } = useTranslation("auth");

  useEffect(() => {
    if (!params) return;

    const from = params.get('from') || '';
    const user = params.get('user');
    const companyIfricId = params.get('companyIfricId') || '';

    if (from === 'ifric' && user === 'new' && companyIfricId) {
      setUserData({
        from,
        isNewUser: true,
        companyIfricId
      });
      setShowIfricDialog(true);
    }
  }, [params]);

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

  return (
    <div className="login-page-container">
      <Toast ref={toast} position="top-right" />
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
    </div>
  );
}

export async function getStaticProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ["auth"])),
    },
  };
}

export default LoginPage;

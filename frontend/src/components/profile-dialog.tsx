// 
// Copyright (c) 2024 IB Systems GmbH 
// 
// Licensed under the Apache License, Version 2.0 (the "License"); 
// you may not use this file except in compliance with the License. 
// You may obtain a copy of the License at 
// 
//   http://www.apache.org/licenses/LICENSE-2.0 
// 
// Unless required by applicable law or agreed to in writing, software 
// distributed under the License is distributed on an "AS IS" BASIS, 
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. 
// See the License for the specific language governing permissions and 
// limitations under the License. 
// 

import { startTimer } from "@/redux/auth/authSlice";
import { RootState } from "@/redux/store";
import { Dialog } from "primereact/dialog";
import { Dispatch, SetStateAction, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "primereact/button";
import { logout } from "@/services/auth/auth-service";
import { clearIndexedDbOnLogout, getAccessGroup } from "@/utility/indexed-db";
import { showToast } from "@/utility/toast";
import router from "next/router";
import { Toast } from "primereact/toast";
import axios from "axios";
import { useTranslation } from "next-i18next";

interface ProfileDialogProps {
    profileDetailProp: boolean;
    setProfileDetailProp: Dispatch<SetStateAction<boolean>>;
}

const ProfileDialog: React.FC<ProfileDialogProps> = ({ 
    profileDetailProp,
    setProfileDetailProp 
}) => {
    const timerValue = useSelector((state: RootState) => state.auth.timerValue);
    const dispatch = useDispatch();
    const toast = useRef<Toast>(null);
    const [userData, setUserData] = useState<any>(null);
    const { t } = useTranslation("navigation");

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const data = await getAccessGroup();
                if (data) {
                    setUserData(data);
                }
            } catch (error) {
                console.error("Error fetching user data:", error);
            }
        };

        fetchUserData();

        const timerId = setInterval(() => {
            dispatch(startTimer());
        }, 1000);

        return () => clearInterval(timerId);
    }, [dispatch]);

    const formatTime = (seconds: any) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const handleLogout = async () => {
        try {
            if (userData && userData.user_email) {
                await clearIndexedDbOnLogout();
                showToast(toast, 'success', 'Logout Successful', 'You have been logged out');
                setTimeout(() => {
                    router.push('/auth/login');
                }, 500);
            } else {
                showToast(toast, 'error', 'Logout Failed', 'User email not found');
            }
        } catch (error) {
            console.error("Logout failed:", error);
            if (axios.isAxiosError(error) && error.response) {
                showToast(toast, "error", "Logout Failed", error.response?.data.message);
            } else {
                showToast(toast, "error", "Logout Failed", "An error occurred during logout");
            }
        }
    };

    return (
        <div className="flex justify-content-center">
            <Dialog 
                visible={profileDetailProp} 
                modal
                header="Profile Details"
                draggable={false} 
                resizable={false}
                style={{ width: '40rem' }}
                onHide={() => setProfileDetailProp(false)}
            >
                {userData ? (
                    <>
                        <p>User Name: {userData.user_name}</p>
                        <p>User Email: {userData.user_email}</p>
                        <Button 
                            label="Logout"
                            className="bg-black-alpha-90 text-white hover:bg-black-alpha-80 border-none"
                            onClick={handleLogout}
                        />
                    </>
                ) : (
                    <p>{t("profile.loading")}</p>
                )}
            </Dialog>
        </div>
    );
};

export default ProfileDialog;
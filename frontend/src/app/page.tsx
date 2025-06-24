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

'use client'

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from 'next/navigation'
import { getAccessGroupData } from "@/utility/auth";
import axios from "axios";

export default function WelcomePage() {
  const router = useRouter();
  const params = useSearchParams();
  const [token, setToken] = useState<string | null>(null);
  const ifxSuiteUrl = process.env.NEXT_PUBLIC_IFX_SUITE_FRONTEND_URL;
  const getParam = (key: string) => {
     const viaHook = params?.get?.(key);
     if (viaHook !== null && viaHook !== undefined) return viaHook;
     if (typeof window !== "undefined") {
       return new URLSearchParams(window.location.search).get(key);
     }
     return null;
   };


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
     setToken(getParam('token') || getParam('jwt'));   
   }, []);
   
   useEffect(() => {
     if (token === null) return;           
     if (token) {
       setIndexedDb(token);
     } else {
       router.push('/auth/login');
     }
   }, [token]);
  
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
    </main>
  );
}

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

import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { jwtDecode } from 'jwt-decode'; 
import { NextComponentType, NextPageContext } from 'next';

interface DecodedToken {
  exp: number; 
}

const withAuth = (WrappedComponent: NextComponentType<NextPageContext>) => {
  const AuthComponent: NextComponentType<NextPageContext> = (props) => {
    const router = useRouter();

    useEffect(() => {
      if (router.pathname !== '/auth/login') {
        const token = localStorage.getItem('jwt_token');
        if (token) {
          try {
            const decoded: DecodedToken = jwtDecode(token);
            const currentTime = Math.floor(Date.now() / 1000);
            if (decoded.exp < currentTime) {
                console.log("decoded.exp < currentTime",decoded.exp < currentTime)
              // Token has expired
              router.push('/auth/login');
            }
          } catch (error) {
            console.error('Failed to decode token:', error);
            router.push('/auth/login');
          }
        } else {
          router.push('/auth/login');
        }
      }
    }, [router]);

    return <WrappedComponent {...props} />;
  };

  if (WrappedComponent.getInitialProps) {
    AuthComponent.getInitialProps = WrappedComponent.getInitialProps;
  }

  return AuthComponent;
};

export default withAuth;
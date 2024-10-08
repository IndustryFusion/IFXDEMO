// Copyright (c) 2024 IB Systems GmbH
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//  http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//

import axios from "axios";
import { CompactEncrypt, compactDecrypt } from 'jose';
import { createHash } from 'crypto';


function deriveKey(secret: string): Uint8Array {
    const hash = createHash('sha256');
    hash.update(secret);
    return new Uint8Array(hash.digest());
}

const ENCRYPTION_KEY: Uint8Array = deriveKey(process.env.NEXT_PUBLIC_JWT_SECRET || '');

if (!process.env.NEXT_PUBLIC_JWT_SECRET) {
    console.warn('WARNING: JWT_SECRET is not set. This is a security risk.');
}

interface LoginData {
    company_ifric_id: string;
    user_name: string;
    jwt_token: string;
    user_role: string;
    access_group_DPP: string;
    access_group_Ifric_Dashboard: string;
    user_email: string;
}

interface AccessGroupData extends Omit<LoginData, 'jwt_token'> {
    id: string;
    jwt_token: string; 
}

async function encryptJWT(jwt: string) {
    try {
        const encoder = new TextEncoder();
        const jwe = await new CompactEncrypt(encoder.encode(jwt))
            .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
            .encrypt(ENCRYPTION_KEY);
        return jwe;
    } catch (error) {
        console.error("Error encrypting JWT:", error);
        throw error;
    }
}

async function decryptJWT(encryptedJWT: string) {
    try {
        const { plaintext } = await compactDecrypt(encryptedJWT, ENCRYPTION_KEY);
        return new TextDecoder().decode(plaintext);
    } catch (error) {
        console.error("Error decrypting JWT:", error);
    }
}

function openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("myDatabase");

        request.onupgradeneeded = function (event) {
            const db = (event.target as IDBOpenDBRequest).result;
            if (!db.objectStoreNames.contains("accessGroupStore")) {
                db.createObjectStore("accessGroupStore", { keyPath: "id" });
            }
        };

        request.onsuccess = function (event) {
            const db = (event.target as IDBOpenDBRequest).result;
            resolve(db);
        };

        request.onerror = function (event) {
            reject("Database error: " + (event.target as IDBOpenDBRequest).error);
        };
    });
}

async function ensureObjectStore(db: IDBDatabase, storeName: string): Promise<void> {
    if (!db.objectStoreNames.contains(storeName)) {
        db.close();
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(db.name, db.version + 1);
            request.onupgradeneeded = function (event) {
                const upgradedDb = (event.target as IDBOpenDBRequest).result;
                if (!upgradedDb.objectStoreNames.contains(storeName)) {
                    upgradedDb.createObjectStore(storeName, { keyPath: "id" });
                }
            };
            request.onsuccess = function (event) {
                const upgradedDb = (event.target as IDBOpenDBRequest).result;
                upgradedDb.close();
                resolve();
            };
            request.onerror = function (event) {
                reject("Error upgrading database: " + (event.target as IDBOpenDBRequest).error);
            };
        });
    }
}

export async function storeAccessGroup(accessGroup: any) {
    try {
        const db = await openDatabase();
        await ensureObjectStore(db, "accessGroupStore");
        const transaction = db.transaction(["accessGroupStore"], "readwrite");
        const objectStore = transaction.objectStore("accessGroupStore");

          // Encrypt the JWT token
        if (accessGroup.jwt_token) {
            accessGroup.jwt_token = await encryptJWT(accessGroup.jwt_token);
        }

        const request = objectStore.put({ id: "accessGroup", data: accessGroup });

        request.onsuccess = function () {
            console.log("Access group data stored successfully");
        };

        request.onerror = function (event) {
            console.error("Error storing access group data: " + (event.target as IDBRequest).error);
        };
    } catch (error) {
        console.error(error);
    }
}

export async function getAccessGroup() {
    try {
        const db = await openDatabase();
        await ensureObjectStore(db, "accessGroupStore");
        const transaction = db.transaction(["accessGroupStore"], "readonly");
        const objectStore = transaction.objectStore("accessGroupStore");

        return new Promise((resolve, reject) => {
            const request = objectStore.get("accessGroup");
            request.onsuccess = async function () {
                const result = request.result;
                if (result && result.data) {
                   if (result.data.jwt_token) {
                        result.data.jwt_token = await decryptJWT(result.data.jwt_token);
                    }
                    resolve(result.data);
                } else {
                    console.error("No access group data found");
                    resolve(null);
                }
            };
            request.onerror = function (event) {
                console.error("Error retrieving access group data: " + (event.target as IDBRequest).error);
                reject(new Error("Failed to retrieve access group data"));
            };
        });
    } catch (error) {
        console.error(error);
        throw error;
    }
}

/*export const fetchACompanyMongoId = async () => {
    try {
        const accessGroupData: any = await getAccessGroup();
        if (accessGroupData && accessGroupData.access_group && accessGroupData.access_group.company_id) {
            const companyId = accessGroupData.access_group.company_id;
            console.log("Company ID:", companyId);

            const response = await axios.get(`${process.env.NEXT_PUBLIC_IFRIC_REGISTRY_BACKEND_URL}/auth/get-access-group/${companyId}`);
            if (response.data) {
                return response.data;
            }
        } else {
            console.error("Company ID not found in access group data");
            return null;
        }
    } catch (error) {
        console.error("Error fetching company MongoDB ID:", error);
        return null;
    }
}*/


export const clearIndexedDbOnLogout = async () => {
    try {
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
            const request = indexedDB.open("myDatabase");
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });

        const transaction = db.transaction(["accessGroupStore"], "readwrite");
        const objectStore = transaction.objectStore("accessGroupStore");
        await objectStore.clear();
        db.close();
    } catch (error) {
        console.error("Error clearing IndexedDB:", error);
    }
};
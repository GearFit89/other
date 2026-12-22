import { initializeApp } from "firebase/app";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
} from "firebase/firestore/lite";
import type { IncrementalCache } from "@opennextjs/aws/types/overrides.js";
import type { Extension } from "@opennextjs/aws/types/cache";

const CACHE_DB_NAME = "opennext_cache";

function getSafeFireBaseKey(
  key: string,
  cacheType: Extension | undefined,
): string {
  return `${cacheType ?? "cache"}_${key.replace(/\//g, "__")}`;
}

const app = initializeApp({
  apiKey: "...", // TODO process.env.FIREBASE_API_KEY
  projectId: "your-project-id", // TODO process.env.FIREBASE_PROJECT_ID
});

const db = getFirestore(app);


// TODO function getDb() {
//   const { env } = getCloudflareContext();
//   const app = getApps().length
//     ? getApps()[0]
//     : initializeApp({
//         apiKey: env.FIREBASE_API_KEY,
//         projectId: env.FIREBASE_PROJECT_ID,
//       });
//   return getFirestore(app);
// }
export const fireBaseCache: IncrementalCache = {
  name: "firebase",

  async get(key, cacheType) {
    const safeKey = getSafeFireBaseKey(key, cacheType);
    const snap = await getDoc(doc(db, CACHE_DB_NAME, safeKey));

    if (!snap.exists()) return null;

    const data = snap.data();
    return {
      value: JSON.parse(data.value),
      lastModified: data.lastModified,
    };
  },

  async set(key, value, cacheType) {
    const safeKey = getSafeFireBaseKey(key, cacheType);
    await setDoc(doc(db, CACHE_DB_NAME, safeKey), {
      value: JSON.stringify(value),
      lastModified: Date.now(),
    });
  },

  async delete(key) {
    await deleteDoc(doc(db, CACHE_DB_NAME, getSafeFireBaseKey(key, "cache")));
    await deleteDoc(doc(db, CACHE_DB_NAME, getSafeFireBaseKey(key, "fetch")));
  },
};

export default fireBaseCache;

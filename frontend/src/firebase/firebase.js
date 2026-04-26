import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyD56km4ZNf4OI3LE5SBIIxH-XBBDzQ0JL8",
    authDomain: "civix-4247d.firebaseapp.com",
    projectId:  "civix-4247d",
    appId:  "1:267291436770:web:37fac869271e7c851f60bb",
  };

  const app = initializeApp(firebaseConfig);
  export const auth = getAuth(app);

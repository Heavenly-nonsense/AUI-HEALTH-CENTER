/* Settings for your copy of the AUI Health Center app.
   1. firebase: paste the values from Firebase console > Project settings > Your apps > Web app.
   2. microsoftTenant: AUI's Microsoft tenant (domain or tenant ID), so only AUI accounts can sign in.
   3. adminEmails: the AUI accounts that manage the app (also listed in firestore.rules). */
window.HC_CONFIG = {
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: ""
  },
  microsoftTenant: "aui.ma",
  allowedEmailDomain: "aui.ma",
  adminEmails: ["y.elkarafi@aui.ma"]
};

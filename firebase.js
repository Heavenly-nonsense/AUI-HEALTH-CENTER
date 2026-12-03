import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInAnonymously, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, collection, getDoc, setDoc, updateDoc, deleteDoc, addDoc, onSnapshot, query, where, runTransaction, writeBatch } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const C = window.HC_CONFIG || {};
if (C.firebase && C.firebase.apiKey) {
  const app = initializeApp(C.firebase);
  const auth = getAuth(app);
  const fs = getFirestore(app);
  const google = new GoogleAuthProvider();
  google.setCustomParameters({ prompt: "select_account" });
  const row = s => ({ k: s.id, ...s.data() });
  window.FB = {
    signInAnon: () => signInAnonymously(auth),
    signInGoogle: async () => {
      try { await signInWithPopup(auth, google); }
      catch (e) {
        if (["auth/popup-blocked", "auth/cancelled-popup-request", "auth/operation-not-supported-in-this-environment"].includes(e.code)) await signInWithRedirect(auth, google);
        else throw e;
      }
    },
    signOut: () => signOut(auth),
    onUser: cb => onAuthStateChanged(auth, cb),
    get: async p => { const s = await getDoc(doc(fs, p)); return s.exists() ? s.data() : null; },
    set: (p, d) => setDoc(doc(fs, p), d),
    update: (p, d) => updateDoc(doc(fs, p), d),
    del: p => deleteDoc(doc(fs, p)),
    add: (c, d) => addDoc(collection(fs, c), d).then(r => r.id),
    newId: c => doc(collection(fs, c)).id,
    watch: (c, cb, err) => onSnapshot(collection(fs, c), s => cb(s.docs.map(row)), err),
    watchWhere: (c, f, v, cb, err) => onSnapshot(query(collection(fs, c), where(f, "==", v)), s => cb(s.docs.map(row)), err),
    watchDoc: (p, cb, err) => onSnapshot(doc(fs, p), s => cb(s.exists() ? row(s) : null), err),
    tx: fn => runTransaction(fs, t => fn({
      get: async p => { const s = await t.get(doc(fs, p)); return s.exists() ? s.data() : null; },
      set: (p, d) => t.set(doc(fs, p), d),
      update: (p, d) => t.update(doc(fs, p), d)
    })),
    batchSet: async items => {
      for (let i = 0; i < items.length; i += 400) {
        const b = writeBatch(fs);
        items.slice(i, i + 400).forEach(([p, d]) => b.set(doc(fs, p), d));
        await b.commit();
      }
    }
  };
  getRedirectResult(auth).catch(e => window.dispatchEvent(new CustomEvent("fb-error", { detail: e })));
}
window.FB_READY = true;
window.dispatchEvent(new Event("fb-ready"));

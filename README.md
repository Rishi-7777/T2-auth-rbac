# Task T2 — Onboarding, Authentication & Role-Based Flows

Built onboarding and account flows (`WelcomeScreen` and `AuthScreen`) covering sign-up, sign-in, password reset, and password visibility toggles. Powered by Firebase Authentication (`onAuthStateChanged`, `createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, `sendPasswordResetEmail`) and Firestore `students/{uid}` profiles to enforce `student` and `admin` role-based access, intern directory views, and admin task creation, editing, and deletion.

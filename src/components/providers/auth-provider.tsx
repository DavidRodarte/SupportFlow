'use client';

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import type { User as AppUser } from '@/lib/types';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { 
    getAuth,
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
    GoogleAuthProvider,
    signInWithPopup,
    User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';


interface AuthContextType {
  user: (AppUser & { uid: string }) | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<AppUser | null>;
  logout: () => Promise<void>;
  signup: (name: string, email: string, pass: string) => Promise<AppUser | null>;
  loginWithGoogle: () => Promise<AppUser | null>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const googleProvider = new GoogleAuthProvider();

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthContextType['user'] | null>(null);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();
  const auth = getAuth();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
            const userDocRef = doc(firestore, 'users', firebaseUser.uid);
            const userDocSnap = await new Promise<any>((resolve) => {
                const unsub = onSnapshot(userDocRef, (snap) => {
                    resolve(snap);
                    unsub();
                });
            });

            if (userDocSnap.exists()) {
                setUser({ ...userDocSnap.data(), uid: firebaseUser.uid } as AuthContextType['user']);
            } else {
                // This case handles users signing up with Google for the first time
                 const newUser: AppUser = {
                    id: firebaseUser.uid,
                    name: firebaseUser.displayName || 'New User',
                    email: firebaseUser.email || '',
                    role: 'USER',
                    avatarUrl: firebaseUser.photoURL || `https://picsum.photos/seed/${firebaseUser.uid}/40/40`,
                };
                await setDoc(userDocRef, { ...newUser, createdAt: serverTimestamp() });
                setUser({ ...newUser, uid: firebaseUser.uid });
            }
        } else {
            setUser(null);
        }
        setLoading(false);
    });

    return () => unsubscribe();
  }, [auth, firestore]);
  
  const handleAuthSuccess = async (firebaseUser: FirebaseUser, name?: string): Promise<AppUser> => {
    const userDocRef = doc(firestore, "users", firebaseUser.uid);
    const userDocSnap = await new Promise<any>((resolve) => {
        const unsub = onSnapshot(userDocRef, (snap) => {
            resolve(snap);
            unsub();
        });
    });

    if (userDocSnap.exists()) {
        const userData = userDocSnap.data() as AppUser;
        setUser({ ...userData, uid: firebaseUser.uid });
        return userData;
    } else {
         const displayName = name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Anonymous';
         const photoURL = firebaseUser.photoURL || `https://picsum.photos/seed/${firebaseUser.uid}/40/40`;

        if (firebaseUser.displayName !== displayName || firebaseUser.photoURL !== photoURL) {
            await updateProfile(firebaseUser, { displayName, photoURL });
        }

        const newUser: AppUser = {
            id: firebaseUser.uid,
            name: displayName,
            email: firebaseUser.email || '',
            role: 'USER', // Default role
            avatarUrl: photoURL,
        };
        await setDoc(userDocRef, { ...newUser, createdAt: serverTimestamp() });
        setUser({ ...newUser, uid: firebaseUser.uid });
        return newUser;
    }
  }

  const login = async (email: string, pass: string): Promise<AppUser | null> => {
    setLoading(true);
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, pass);
        return await handleAuthSuccess(userCredential.user);
    } catch (error) {
        console.error("Firebase login error:", error);
        throw error;
    } finally {
        setLoading(false);
    }
  };

  const loginWithGoogle = async (): Promise<AppUser | null> => {
    setLoading(true);
    try {
        const userCredential = await signInWithPopup(auth, googleProvider);
        return await handleAuthSuccess(userCredential.user);
    } catch (error) {
        console.error("Google sign-in error:", error);
        throw error;
    } finally {
        setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    await signOut(auth);
    setUser(null);
    setLoading(false);
  };
  
  const signup = async (name: string, email: string, pass: string): Promise<AppUser | null> => {
    setLoading(true);
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
        const firebaseUser = userCredential.user;
        
        return await handleAuthSuccess(firebaseUser, name);
    } catch(error) {
        console.error("Firebase signup error:", error);
        throw error;
    } finally {
        setLoading(false);
    }
  }

  const value = {
    user,
    loading,
    login,
    logout,
    signup,
    loginWithGoogle,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

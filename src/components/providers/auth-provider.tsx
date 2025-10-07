'use client';

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import type { User } from '@/lib/types';
import { mockUsers } from '@/lib/mock-data';
import { auth } from '@/lib/firebase/config';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
    GoogleAuthProvider,
    signInWithPopup,
    User as FirebaseUser
} from 'firebase/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<User | null>;
  logout: () => Promise<void>;
  signup: (name: string, email: string, pass: string) => Promise<User | null>;
  loginWithGoogle: () => Promise<User | null>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const googleProvider = new GoogleAuthProvider();

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser) {
            // Check if user exists in mock data, if so use their role.
            const existingUser = mockUsers.find(u => u.email === firebaseUser.email);
            const userRole = existingUser ? existingUser.role : 'USER';
            
            const appUser: User = {
                id: firebaseUser.uid,
                name: firebaseUser.displayName || firebaseUser.email || 'Anonymous',
                email: firebaseUser.email || '',
                role: userRole,
                avatarUrl: firebaseUser.photoURL || `https://picsum.photos/seed/${firebaseUser.uid}/40/40`,
            };
            setUser(appUser);
            if (!sessionStorage.getItem('supportflow-user')) {
              sessionStorage.setItem('supportflow-user', JSON.stringify(appUser));
            }
        } else {
            setUser(null);
            sessionStorage.removeItem('supportflow-user');
        }
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);
  
  const handleAuthSuccess = (firebaseUser: FirebaseUser): User => {
    const existingUser = mockUsers.find(u => u.email === firebaseUser.email);
    const userRole = existingUser ? existingUser.role : 'USER';

    const appUser: User = {
        id: firebaseUser.uid,
        name: firebaseUser.displayName || firebaseUser.email || 'Anonymous',
        email: firebaseUser.email || '',
        role: userRole,
        avatarUrl: firebaseUser.photoURL || `https://picsum.photos/seed/${firebaseUser.uid}/40/40`,
    };
    
    // Ensure mockUsers has the latest user info
    if (!existingUser) {
        mockUsers.push({
            id: appUser.id,
            name: appUser.name,
            email: appUser.email,
            role: appUser.role,
            avatarUrl: appUser.avatarUrl,
        });
    } else if (existingUser.id !== appUser.id) {
        // Update mock user id if it's different (e.g. from initial mock data)
        existingUser.id = appUser.id;
    }


    setUser(appUser);
    sessionStorage.setItem('supportflow-user', JSON.stringify(appUser));
    return appUser;
  }

  const login = async (email: string, pass: string): Promise<User | null> => {
    setLoading(true);
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, pass);
        return handleAuthSuccess(userCredential.user);
    } catch (error) {
        console.error("Firebase login error:", error);
        throw error;
    } finally {
        setLoading(false);
    }
  };

  const loginWithGoogle = async (): Promise<User | null> => {
    setLoading(true);
    try {
        const userCredential = await signInWithPopup(auth, googleProvider);
        return handleAuthSuccess(userCredential.user);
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
    sessionStorage.removeItem('supportflow-user');
    setLoading(false);
  };
  
  const signup = async (name: string, email: string, pass: string): Promise<User | null> => {
    setLoading(true);
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
        const firebaseUser = userCredential.user;
        
        await updateProfile(firebaseUser, { 
            displayName: name,
            photoURL: `https://picsum.photos/seed/${firebaseUser.uid}/40/40`
        });

        // We need to reload the user to get the updated profile
        await firebaseUser.reload();
        const updatedFirebaseUser = auth.currentUser;

        if (!updatedFirebaseUser) {
            throw new Error("Failed to update user profile.");
        }

        return handleAuthSuccess(updatedFirebaseUser);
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

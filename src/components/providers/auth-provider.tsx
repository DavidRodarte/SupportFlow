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
    User as FirebaseUser
} from 'firebase/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<User | null>;
  logout: () => Promise<void>;
  signup: (name: string, email: string, pass: string) => Promise<User | null>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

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
            sessionStorage.setItem('supportflow-user', JSON.stringify(appUser));
        } else {
            setUser(null);
            sessionStorage.removeItem('supportflow-user');
        }
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string): Promise<User | null> => {
    setLoading(true);
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, pass);
        const firebaseUser = userCredential.user;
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
        sessionStorage.setItem('supportflow-user', JSON.stringify(appUser));
        return appUser;
    } catch (error) {
        console.error("Firebase login error:", error);
        // Let the UI handle the error message based on the thrown error.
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

        // Add user to mock data to maintain role consistency for this session
        const newUser: User = {
            id: firebaseUser.uid,
            name,
            email,
            role: 'USER',
            avatarUrl: `https://picsum.photos/seed/${firebaseUser.uid}/40/40`
        };
        mockUsers.push(newUser);

        setUser(newUser);
        sessionStorage.setItem('supportflow-user', JSON.stringify(newUser));
        return newUser;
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
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

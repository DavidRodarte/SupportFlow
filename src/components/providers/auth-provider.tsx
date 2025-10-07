'use client';

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import type { User } from '@/lib/types';
import { mockUsers } from '@/lib/mock-data';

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
    // Mock checking for a logged-in user in session storage
    try {
      const storedUser = sessionStorage.getItem('supportflow-user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Could not parse user from session storage", error);
    }
    setLoading(false);
  }, []);

  const login = async (email: string): Promise<User | null> => {
    setLoading(true);
    // Mock login logic
    const foundUser = mockUsers.find(u => u.email === email);
    if (foundUser) {
      setUser(foundUser);
      sessionStorage.setItem('supportflow-user', JSON.stringify(foundUser));
      setLoading(false);
      return foundUser;
    }
    setLoading(false);
    return null;
  };

  const logout = async () => {
    setLoading(true);
    // Mock logout logic
    setUser(null);
    sessionStorage.removeItem('supportflow-user');
    setLoading(false);
  };
  
  const signup = async (name: string, email: string): Promise<User | null> => {
    setLoading(true);
    const existingUser = mockUsers.find(u => u.email === email);
    if(existingUser) {
        setLoading(false);
        throw new Error("User with this email already exists.");
    }
    const newUser: User = {
        id: (mockUsers.length + 1).toString(),
        name,
        email,
        role: 'USER',
        avatarUrl: `https://picsum.photos/seed/user${mockUsers.length+1}/40/40`
    };
    mockUsers.push(newUser);
    setUser(newUser);
    sessionStorage.setItem('supportflow-user', JSON.stringify(newUser));
    setLoading(false);
    return newUser;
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

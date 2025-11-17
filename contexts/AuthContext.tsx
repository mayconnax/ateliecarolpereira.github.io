import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { api } from '../services/api';
import type { User } from '../types';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (name: string, email: string, pass:string) => Promise<void>;
  sendPasswordResetEmail: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
            const userProfile = await api.getUserProfile(firebaseUser.uid);
            setUser(userProfile);
        } else {
            setUser(null);
        }
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);


  const login = async (email: string, password: string): Promise<void> => {
    try {
        await api.login(email, password);
    } catch (error) {
        console.error("Login failed:", error);
        throw error;
    }
  };

  const logout = async () => {
    await api.logout();
  };

  const register = async (name: string, email: string, password: string): Promise<void> => {
    try {
        await api.register(name, email, password);
    } catch(error) {
        console.error("Registration failed:", error)
        throw error;
    }
  };

  const sendPasswordResetEmail = async (email: string) => {
    try {
        await api.sendPasswordReset(email);
    } catch (error) {
        console.error("Password reset failed:", error);
        throw error;
    }
  };

  const signInWithGoogle = async (): Promise<void> => {
    try {
        await api.signInWithGoogle();
    } catch (error) {
        console.error("Google Sign-In failed:", error);
        throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register, sendPasswordResetEmail, signInWithGoogle }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
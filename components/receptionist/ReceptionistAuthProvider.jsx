"use client"

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const ReceptionistContext = createContext(undefined);

export function useReceptionist() {
  const ctx = useContext(ReceptionistContext);
  if (!ctx) throw new Error("useReceptionist must be used within ReceptionistAuthProvider");
  return ctx;
}

export default function ReceptionistAuthProvider({ children }) {
  const [receptionist, setReceptionist] = useState(null);
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("receptionist");
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed?.id) {
        setReceptionist(parsed);
      }
    } catch {
      localStorage.removeItem("receptionist");
    }
  }, []);

  useEffect(() => {
    if (!receptionist) {
      localStorage.removeItem("receptionist");
      return;
    }
    localStorage.setItem("receptionist", JSON.stringify(receptionist));
  }, [receptionist]);

  function openLogin() {
    setIsLoginOpen(true);
  }
  function closeLogin() {
    setIsLoginOpen(false);
  }

  const value = useMemo(() => ({
    receptionist,
    setReceptionist,
    openLogin,
    closeLogin,
    isLoginOpen,
  }), [receptionist, isLoginOpen]);

  return (
    <ReceptionistContext.Provider value={value}>
      {children}
    </ReceptionistContext.Provider>
  );
}

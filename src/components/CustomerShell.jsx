'use client';

import { useState, createContext, useContext } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import ModalCS from './ModalCS';

const CSContext = createContext({ openCS: () => {} });

export function useCSModal() {
  return useContext(CSContext);
}

export default function CustomerShell({ children }) {
  const [csOpen, setCsOpen] = useState(false);

  return (
    <CSContext.Provider value={{ openCS: () => setCsOpen(true) }}>
      <div className="min-h-screen flex flex-col">
        <Navbar onOpenCS={() => setCsOpen(true)} />
        <div className="flex-1">{children}</div>
        <Footer />
        <ModalCS open={csOpen} onClose={() => setCsOpen(false)} />
      </div>
    </CSContext.Provider>
  );
}

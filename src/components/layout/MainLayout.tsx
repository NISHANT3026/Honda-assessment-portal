import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { LoginModal } from '../auth/LoginModal';

export function MainLayout() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F4F6] font-sans overflow-x-hidden">
      <Header onLoginClick={() => setIsLoginModalOpen(true)} />
      
      <main className="flex-grow flex flex-col relative z-0">
        <Outlet />
      </main>

      <Footer />
      
      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
      />
    </div>
  );
}

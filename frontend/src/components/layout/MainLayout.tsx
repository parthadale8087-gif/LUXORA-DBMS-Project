import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../common/Navbar';
import { Footer } from '../common/Footer';
import { AppointmentModal } from '../common/AppointmentModal';

export const MainLayout: React.FC = () => {
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-luxora-black text-luxora-lightGray">
      <Navbar onOpenAppointmentModal={() => setIsAppointmentModalOpen(true)} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <AppointmentModal
        isOpen={isAppointmentModalOpen}
        onClose={() => setIsAppointmentModalOpen(false)}
      />
    </div>
  );
};

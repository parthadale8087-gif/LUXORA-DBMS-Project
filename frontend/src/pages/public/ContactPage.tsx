import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Mail, Clock, Calendar, CheckCircle } from 'lucide-react';
import { Boutique } from '../../types';
import { AppointmentModal } from '../../components/common/AppointmentModal';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

export const ContactPage: React.FC = () => {
  const { success } = useToast();
  const [boutiques, setBoutiques] = useState<Boutique[]>([]);
  const [selectedBoutiqueId, setSelectedBoutiqueId] = useState<number | undefined>();
  const [isAppointmentOpen, setIsAppointmentOpen] = useState(false);

  // In-page contact form
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Acquisition Advisory');
  const [message, setMessage] = useState('');
  const [isSent, setIsSent] = useState(false);

  useEffect(() => {
    api.get('/boutiques').then((res) => res.data.success && setBoutiques(res.data.boutiques));
  }, []);

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSent(true);
    success('Inquiry Received', 'Our senior client concierge will contact you within 2 business hours.');
    setFullName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  const handleBookSalon = (bId: number) => {
    setSelectedBoutiqueId(bId);
    setIsAppointmentOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
          Global Presence
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-luxora-white">
          Our Boutique Salons & Concierge
        </h1>
        <p className="text-xs sm:text-sm text-luxora-muted leading-relaxed">
          Experience our rare timepieces in person within private salon suites. Select your preferred global location or send an inquiry to our head horologists.
        </p>
      </div>

      {/* 4 Global Boutiques Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {boutiques.map((b) => (
          <div
            key={b.id}
            className="rounded-2xl bg-luxora-card border border-luxora-border overflow-hidden flex flex-col justify-between group hover:border-luxora-gold/50 transition-all duration-300"
          >
            <div className="aspect-[16/10] overflow-hidden bg-luxora-surface relative">
              <img
                src={b.image_url || 'https://images.unsplash.com/photo-1541123437800-1bb1317badc2?auto=format&fit=crop&w=600&q=80'}
                alt={b.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute top-3 left-3 bg-luxora-black/80 px-2.5 py-0.5 rounded text-[10px] uppercase font-bold text-luxora-gold tracking-widest backdrop-blur-sm border border-luxora-border">
                {b.city}
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="font-serif text-lg font-bold text-luxora-white">{b.name}</h3>
                <div className="mt-3 space-y-1.5 text-xs text-luxora-muted">
                  <p className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-luxora-gold shrink-0 mt-0.5" />
                    <span>{b.address}, {b.city}, {b.postal_code}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-luxora-gold shrink-0" />
                    <span>{b.phone}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-luxora-gold shrink-0" />
                    <span>{b.email}</span>
                  </p>
                  <p className="flex items-center gap-2 pt-1 text-[11px] text-luxora-lightGray/80">
                    <Clock className="w-3.5 h-3.5 text-luxora-gold shrink-0" />
                    <span>{b.opening_hours}</span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleBookSalon(b.id)}
                className="w-full py-2.5 rounded-lg text-xs uppercase tracking-wider font-semibold bg-luxora-surface border border-luxora-border text-luxora-gold hover:bg-luxora-gold hover:text-luxora-black transition-all flex items-center justify-center gap-2"
              >
                <Calendar className="w-3.5 h-3.5" /> Reserve Visit
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Inquiry Form */}
      <div className="p-8 sm:p-12 rounded-3xl bg-luxora-card border border-luxora-border max-w-3xl mx-auto shadow-xl">
        <div className="text-center mb-8 space-y-2">
          <h2 className="font-serif text-2xl font-bold text-luxora-white">Direct Concierge Inquiry</h2>
          <p className="text-xs text-luxora-muted">
            Inquire about off-catalog acquisitions, bespoke complications, or private vault consignments.
          </p>
        </div>

        {isSent ? (
          <div className="p-6 rounded-xl bg-emerald-950/40 border border-emerald-800 text-center space-y-2">
            <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto" />
            <h4 className="font-serif text-base font-semibold text-luxora-white">Message Dispatched</h4>
            <p className="text-xs text-emerald-200">
              Thank you for contacting LUXORA. A designated client concierge has received your request.
            </p>
          </div>
        ) : (
          <form onSubmit={handleInquirySubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Lord / Lady / Dr. / Mr. / Ms."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="client@luxury.com"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                >
                  <option value="Acquisition Advisory">Acquisition Advisory</option>
                  <option value="Private Salon Viewing">Private Salon Viewing</option>
                  <option value="Provenance & Certificate Verification">Provenance Verification</option>
                  <option value="Watch Restoration & Servicing">Watch Restoration & Servicing</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">Message</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Detail your request or the specific reference you are seeking..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl text-xs uppercase tracking-widest font-semibold bg-luxora-gold text-luxora-black hover:bg-luxora-goldLight transition-all shadow-gold-subtle"
            >
              Submit Private Inquiry
            </button>
          </form>
        )}
      </div>

      <AppointmentModal
        isOpen={isAppointmentOpen}
        defaultBoutiqueId={selectedBoutiqueId}
        onClose={() => setIsAppointmentOpen(false)}
      />
    </div>
  );
};

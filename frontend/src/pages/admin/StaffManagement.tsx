import React, { useState, useEffect } from 'react';
import { Plus, Search, UserCheck, Shield, Building2, Phone, Mail, Award } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Staff, Boutique } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function StaffManagement() {
  const { showToast } = useToast();
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [boutiques, setBoutiques] = useState<Boutique[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    boutiqueId: '',
    designation: 'Senior Horological Specialist',
    employeeCode: '',
  });

  useEffect(() => {
    fetchBoutiques();
    fetchStaff();
  }, []);

  const fetchBoutiques = async () => {
    try {
      const res = await api.get('/boutiques');
      setBoutiques(res.data.boutiques || []);
      if (res.data.boutiques?.length > 0) {
        setFormData((prev) => ({ ...prev, boutiqueId: res.data.boutiques[0].id.toString() }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const res = await api.get('/staff');
      setStaffList(res.data.staff || []);
    } catch (err) {
      showToast('error', 'Failed to retrieve staff directory.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.email.trim() || !formData.password.trim() || !formData.boutiqueId) {
      showToast('error', 'Please fill in all required fields.');
      return;
    }

    try {
      await api.post('/staff', {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        phone: formData.phone.trim(),
        boutiqueId: parseInt(formData.boutiqueId, 10),
        designation: formData.designation,
        employeeCode: formData.employeeCode.trim() || `EMP-${Date.now().toString().slice(-4)}`,
      });

      showToast('success', `Staff member ${formData.fullName} successfully registered.`);
      setIsModalOpen(false);
      setFormData({
        fullName: '',
        email: '',
        password: '',
        phone: '',
        boutiqueId: boutiques[0]?.id.toString() || '',
        designation: 'Senior Horological Specialist',
        employeeCode: '',
      });
      fetchStaff();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to create staff member.');
    }
  };

  const filtered = staffList.filter((s) =>
    s.full_name.toLowerCase().includes(search.toLowerCase()) ||
    s.email?.toLowerCase().includes(search.toLowerCase()) ||
    s.boutique_name?.toLowerCase().includes(search.toLowerCase()) ||
    s.employee_code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif text-white tracking-wide">Boutique Staff & Specialists</h1>
          <p className="text-gray-400 text-sm mt-1">
            Manage master watchmakers, salon concierges, and boutique directors across global locations
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-2 bg-gold hover:bg-gold-light text-black px-5 py-2.5 text-xs uppercase tracking-wider font-semibold transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Staff Specialist</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-[#171717] p-4 border border-neutral-800 flex justify-between items-center">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search specialist name, email, employee code, boutique..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0B0B0B] border border-neutral-700 text-white pl-10 pr-4 py-2 text-sm focus:border-gold focus:outline-none"
          />
        </div>
        <div className="text-xs text-gray-400 uppercase tracking-wider">
          Total Specialists: <span className="text-gold font-bold">{staffList.length}</span>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <LoadingSpinner message="Querying salon personnel archives..." />
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-[#171717] border border-neutral-800 text-gray-400">
          No staff records match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((st) => (
            <div
              key={st.id}
              className="bg-[#171717] border border-neutral-800 p-6 flex flex-col justify-between hover:border-gold/40 transition group"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 bg-white/5 border border-neutral-700 flex items-center justify-center font-serif text-lg text-gold font-bold">
                    {st.full_name.charAt(0)}
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 uppercase tracking-wider bg-gold/10 text-gold border border-gold/30">
                    {st.employee_code}
                  </span>
                </div>

                <div className="mt-4">
                  <h3 className="text-lg font-serif text-white tracking-wide">{st.full_name}</h3>
                  <div className="text-xs text-gold uppercase tracking-wider mt-0.5 flex items-center space-x-1">
                    <Award className="w-3 h-3 text-gold" />
                    <span>{st.designation}</span>
                  </div>
                  <div className="text-xs text-gray-400 mt-2 flex items-center space-x-1.5">
                    <Building2 className="w-3.5 h-3.5 text-gray-500" />
                    <span>{st.boutique_name} ({st.boutique_city})</span>
                  </div>
                </div>

                <div className="mt-4 space-y-1 text-xs text-gray-400 pt-3 border-t border-neutral-800/80">
                  <div className="flex items-center space-x-2">
                    <Mail className="w-3 h-3 text-gray-500" />
                    <span>{st.email}</span>
                  </div>
                  <div className="flex items-center space-x-2 font-mono">
                    <Phone className="w-3 h-3 text-gray-500" />
                    <span>{st.phone || 'Direct line'}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-800 flex items-center justify-between text-xs text-gray-400">
                <div>
                  Active Bookings: <span className="text-gold font-mono font-semibold">{st.assigned_bookings_count || 0}</span>
                </div>
                <div>
                  Appointments: <span className="text-white font-mono font-semibold">{st.assigned_appointments_count || 0}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Staff Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#171717] border border-neutral-800 max-w-lg w-full p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <h2 className="text-xl font-serif text-white tracking-wide">
                Register Horological Specialist
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Marc Dubois, Elena Rostova"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="specialist@luxora.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Initial Password *
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    placeholder="+41 22 555 0100"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Employee Code
                  </label>
                  <input
                    type="text"
                    placeholder="EMP-GVA-01"
                    value={formData.employeeCode}
                    onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Assigned Boutique *
                  </label>
                  <select
                    required
                    value={formData.boutiqueId}
                    onChange={(e) => setFormData({ ...formData, boutiqueId: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                  >
                    {boutiques.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.city})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Designation
                  </label>
                  <select
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                  >
                    <option value="Senior Horological Specialist">Senior Horological Specialist</option>
                    <option value="Master Watchmaker">Master Watchmaker</option>
                    <option value="Boutique Director">Boutique Director</option>
                    <option value="VIP Client Advisor">VIP Client Advisor</option>
                    <option value="Salon Concierge">Salon Concierge</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs uppercase tracking-wider text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gold hover:bg-gold-light text-black px-6 py-2 text-xs uppercase tracking-wider font-semibold transition"
                >
                  Register Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
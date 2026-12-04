import React, { useState, useEffect } from 'react';
import { Plus, Search, ShieldCheck, Award, FileText, Calendar, Building2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Watch, InventoryItem } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

export default function CertificateManagement() {
  const { showToast } = useToast();
  const [certificates, setCertificates] = useState<any[]>([]);
  const [watches, setWatches] = useState<Watch[]>([]);
  const [inventoryList, setInventoryList] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    watchId: '',
    inventoryId: '',
    certificateNumber: '',
    certificateType: 'COSC Chronometer',
    issueDate: new Date().toISOString().split('T')[0],
    expiryDate: '',
    issuedBy: 'Contrôle Officiel Suisse des Chronomètres (COSC)',
    digitalCertificateUrl: '',
  });

  useEffect(() => {
    fetchPrerequisites();
    fetchCertificates();
  }, []);

  const fetchPrerequisites = async () => {
    try {
      const [wRes, iRes] = await Promise.all([
        api.get('/watches?limit=100'),
        api.get('/inventory?limit=100'),
      ]);
      setWatches(wRes.data.watches || []);
      setInventoryList(iRes.data.inventory || []);
      if (wRes.data.watches?.length > 0) {
        setFormData((prev) => ({
          ...prev,
          watchId: wRes.data.watches[0].id.toString(),
          inventoryId: iRes.data.inventory?.[0]?.id.toString() || '',
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (search) params.search = search;
      const res = await api.get('/certificates', { params });
      setCertificates(res.data.certificates || []);
    } catch (err) {
      showToast('error', 'Failed to retrieve certificates.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = () => {
    const certNum = `CERT-LUX-${Math.floor(100000 + Math.random() * 900000)}`;
    setFormData((prev) => ({
      ...prev,
      certificateNumber: certNum,
      issueDate: new Date().toISOString().split('T')[0],
      digitalCertificateUrl: `https://verify.luxora.ch/cert/${certNum}`,
    }));
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.watchId || !formData.inventoryId || !formData.certificateNumber.trim() || !formData.issuedBy.trim()) {
      showToast('error', 'Please fill in all mandatory certificate fields.');
      return;
    }

    try {
      await api.post('/certificates', {
        watchId: parseInt(formData.watchId, 10),
        inventoryId: parseInt(formData.inventoryId, 10),
        certificateNumber: formData.certificateNumber.trim(),
        certificateType: formData.certificateType,
        issueDate: formData.issueDate,
        expiryDate: formData.expiryDate || null,
        issuedBy: formData.issuedBy.trim(),
        digitalCertificateUrl: formData.digitalCertificateUrl.trim() || null,
      });

      showToast('success', `Certificate ${formData.certificateNumber} officially recorded.`);
      setIsModalOpen(false);
      fetchCertificates();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to issue certificate.');
    }
  };

  const filtered = certificates.filter((c) =>
    c.certificate_number?.toLowerCase().includes(search.toLowerCase()) ||
    c.serial_number?.toLowerCase().includes(search.toLowerCase()) ||
    c.model_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif text-white tracking-wide">Horological Certificates & Provenance</h1>
          <p className="text-gray-400 text-sm mt-1">
            Register and manage COSC chronometer accreditations, Geneva Seals, and manufacture authenticity credentials
          </p>
        </div>
        <button
          onClick={handleOpenModal}
          className="flex items-center space-x-2 bg-gold hover:bg-gold-light text-black px-5 py-2.5 text-xs uppercase tracking-wider font-semibold transition"
        >
          <Plus className="w-4 h-4" />
          <span>Issue Certificate</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-[#171717] p-4 border border-neutral-800 flex justify-between items-center">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search certificate number, serial number, watch..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0B0B0B] border border-neutral-700 text-white pl-10 pr-4 py-2 text-sm focus:border-gold focus:outline-none"
          />
        </div>
        <div className="text-xs text-gray-400 uppercase tracking-wider">
          Total Issued: <span className="text-gold font-bold">{certificates.length}</span>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner message="Auditing Swiss cert registers..." />
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-[#171717] border border-neutral-800 text-gray-400">
          No certificates match the search criteria.
        </div>
      ) : (
        <div className="bg-[#171717] border border-neutral-800 overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-[#0B0B0B] text-xs uppercase tracking-wider text-gray-400 border-b border-neutral-800">
              <tr>
                <th className="py-3.5 px-4">Certificate #</th>
                <th className="py-3.5 px-4">Accreditation Type</th>
                <th className="py-3.5 px-4">Timepiece & Brand</th>
                <th className="py-3.5 px-4">Serial Number</th>
                <th className="py-3.5 px-4">Issuing Authority</th>
                <th className="py-3.5 px-4">Issue Date</th>
                <th className="py-3.5 px-4 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {filtered.map((cert) => (
                <tr key={cert.id} className="hover:bg-neutral-900/60 transition">
                  <td className="py-3.5 px-4 font-mono font-bold text-gold text-xs">
                    {cert.certificate_number}
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <span className="px-2.5 py-1 uppercase tracking-wider font-semibold bg-amber-950/40 text-amber-300 border border-amber-800/60">
                      {cert.certificate_type}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{cert.model_name}</div>
                    <div className="text-xs text-gold font-mono">{cert.brand_name} • {cert.reference_number}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-white">
                    {cert.serial_number}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-gray-300">
                    {cert.issued_by}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-gray-400">
                    {formatDate(cert.issue_date)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {cert.digital_certificate_url ? (
                      <a
                        href={cert.digital_certificate_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-gold hover:underline font-mono inline-flex items-center space-x-1"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Verify Seal</span>
                      </a>
                    ) : (
                      <span className="text-xs text-gray-500 font-mono">Vault Stamped</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#171717] border border-neutral-800 max-w-lg w-full p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <h2 className="text-xl font-serif text-white tracking-wide">
                Issue Authenticity Certificate
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Watch Model *
                </label>
                <select
                  required
                  value={formData.watchId}
                  onChange={(e) => setFormData({ ...formData, watchId: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                >
                  {watches.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.brand_name} - {w.model_name} ({w.reference_number})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Physical Watch Serial Number *
                </label>
                <select
                  required
                  value={formData.inventoryId}
                  onChange={(e) => setFormData({ ...formData, inventoryId: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                >
                  {inventoryList.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      SN: {inv.serial_number} - {inv.model_name} ({inv.boutique_name})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Certificate Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.certificateNumber}
                    onChange={(e) => setFormData({ ...formData, certificateNumber: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Accreditation Type
                  </label>
                  <select
                    value={formData.certificateType}
                    onChange={(e) => setFormData({ ...formData, certificateType: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                  >
                    <option value="COSC Chronometer">COSC Chronometer</option>
                    <option value="Geneva Seal">Geneva Seal (Poinçon de Genève)</option>
                    <option value="METAS Master Chronometer">METAS Master Chronometer</option>
                    <option value="Manufacture Authenticity">Manufacture Authenticity</option>
                    <option value="Diamond Gemological">Diamond Gemological (GIA)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Issuing Laboratory / Authority *
                </label>
                <input
                  type="text"
                  required
                  value={formData.issuedBy}
                  onChange={(e) => setFormData({ ...formData, issuedBy: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Issue Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.issueDate}
                    onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Expiry / Recertification Date
                  </label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Digital Verification URL
                </label>
                <input
                  type="url"
                  value={formData.digitalCertificateUrl}
                  onChange={(e) => setFormData({ ...formData, digitalCertificateUrl: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                />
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
                  Record Certificate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
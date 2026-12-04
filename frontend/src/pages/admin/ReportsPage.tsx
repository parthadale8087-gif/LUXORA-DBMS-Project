import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Filter,
  Search,
  Calendar,
  Layers,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

const REPORT_TYPES = [
  { id: 'inventory', name: 'Total Watch Inventory', desc: 'All physical serialized watches, condition, cost, and vault locations' },
  { id: 'brand-wise', name: 'Brand-wise Distribution', desc: 'Models in catalog, inventory counts, and total asset valuation per brand' },
  { id: 'bookings', name: 'VIP Reservations & Viewings', desc: 'Client reservations, boutique schedules, statuses, and assigned specialists' },
  { id: 'customers', name: 'Customer Engagement & Spend', desc: 'Patron lifetime transactions, order volume, and registration history' },
  { id: 'monthly-revenue', name: 'Monthly Financial Performance', desc: 'Historical monthly gross sales revenue, settled orders, and volume trends' },
  { id: 'popular-watches', name: 'Popular & High-Demand Watches', desc: 'Ranking by customer bookings, wishlist saves, and sales conversions' },
  { id: 'available-stock', name: 'Available Vault Stock', desc: 'All watches currently ready for private showing or immediate delivery' },
  { id: 'sold-watches', name: 'Delivered / Sold Timepieces', desc: 'Acquisition history of delivered watches with client references' },
  { id: 'staff-performance', name: 'Specialist Performance', desc: 'Consultations handled, handovers fulfilled, and revenue generated per staff' },
  { id: 'service-history', name: 'Calibre Maintenance & Servicing', desc: 'Overhaul logs, costs, and next recommended inspection dates' },
];

export default function ReportsPage() {
  const { showToast } = useToast();
  const [selectedType, setSelectedType] = useState('inventory');
  const [reportTitle, setReportTitle] = useState('Total Watch Inventory Report');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  // Filters & Pagination
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    setPage(1);
    fetchReport(1);
  }, [selectedType]);

  const fetchReport = async (pageNumber: number = page) => {
    try {
      setLoading(true);
      const params: any = {
        type: selectedType,
        page: pageNumber,
        limit: 25,
      };
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (search) params.search = search;

      const res = await api.get('/reports', { params });
      setReportTitle(res.data.title || 'Executive Report');
      setData(res.data.data || []);
      setTotalPages(res.data.totalPages || 1);
      setTotalCount(res.data.totalCount || 0);
      setPage(res.data.page || 1);
    } catch (err) {
      showToast('error', 'Failed to generate report from MySQL database.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilter = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchReport(1);
  };

  const handleExportCSV = async () => {
    try {
      setDownloading(true);
      const token = localStorage.getItem('luxora_token');
      const queryParams = new URLSearchParams({
        type: selectedType,
        format: 'csv',
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
        ...(search ? { search } : {}),
      }).toString();

      const response = await fetch(`/api/reports?${queryParams}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `LUXORA_${selectedType}_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      showToast('success', 'Report exported to CSV successfully.');
    } catch (err) {
      showToast('error', 'Failed to download CSV export.');
    } finally {
      setDownloading(false);
    }
  };

  const headers = data.length > 0 ? Object.keys(data[0]) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif text-white tracking-wide">Executive Intelligence & Reports</h1>
          <p className="text-gray-400 text-sm mt-1">
            Generate and export comprehensive DBMS SQL-driven analytics and regulatory audit logs
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          disabled={downloading || data.length === 0}
          className="flex items-center space-x-2 bg-gold hover:bg-gold-light text-black px-5 py-2.5 text-xs uppercase tracking-wider font-semibold transition disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>{downloading ? 'Exporting...' : 'Export to CSV'}</span>
        </button>
      </div>

      {/* Report Selector Pills */}
      <div className="bg-[#171717] p-4 border border-neutral-800">
        <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
          Select Analytical Report:
        </label>
        <div className="flex flex-wrap gap-2">
          {REPORT_TYPES.map((rt) => (
            <button
              key={rt.id}
              onClick={() => setSelectedType(rt.id)}
              className={`px-3 py-1.5 text-xs uppercase tracking-wider transition font-medium ${
                selectedType === rt.id
                  ? 'bg-gold text-black font-semibold'
                  : 'bg-[#0B0B0B] text-gray-400 hover:text-white border border-neutral-800 hover:border-neutral-700'
              }`}
            >
              {rt.name}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#171717] p-4 border border-neutral-800">
        <form onSubmit={handleApplyFilter} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="relative flex-1">
            <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">Search Report</label>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter by keyword, reference, name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white pl-10 pr-4 py-2 text-xs focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-xs focus:border-gold focus:outline-none font-mono"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-xs focus:border-gold focus:outline-none font-mono"
            />
          </div>

          <button
            type="submit"
            className="bg-neutral-800 hover:bg-neutral-700 text-white px-6 py-2 text-xs uppercase tracking-wider font-semibold transition"
          >
            Run Report
          </button>
        </form>
      </div>

      {/* Table Header Info */}
      <div className="flex justify-between items-center text-xs text-gray-400 px-1">
        <div className="flex items-center space-x-2">
          <FileText className="w-4 h-4 text-gold" />
          <span className="font-serif text-sm text-white">{reportTitle}</span>
          <span className="text-gray-500">• {totalCount} total rows</span>
        </div>
        <div>Page {page} of {totalPages}</div>
      </div>

      {/* Data Table */}
      {loading ? (
        <LoadingSpinner message="Executing relational analytical SQL queries..." />
      ) : data.length === 0 ? (
        <div className="text-center py-16 bg-[#171717] border border-neutral-800 text-gray-400">
          No records found for this query parameter.
        </div>
      ) : (
        <div className="bg-[#171717] border border-neutral-800 overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="bg-[#0B0B0B] text-gray-400 uppercase tracking-wider border-b border-neutral-800">
              <tr>
                {headers.map((h) => (
                  <th key={h} className="py-3 px-4 font-semibold whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {data.map((row, idx) => (
                <tr key={idx} className="hover:bg-neutral-900/60 transition">
                  {headers.map((h) => (
                    <td key={h} className="py-3 px-4 whitespace-nowrap font-mono">
                      {row[h] !== null && row[h] !== undefined ? String(row[h]) : '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center pt-2">
          <button
            onClick={() => {
              const p = Math.max(1, page - 1);
              setPage(p);
              fetchReport(p);
            }}
            disabled={page <= 1}
            className="flex items-center space-x-1 px-4 py-2 bg-[#171717] border border-neutral-800 text-xs uppercase tracking-wider text-gray-400 hover:text-white disabled:opacity-30"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>
          <span className="text-xs text-gray-400 font-mono">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => {
              const p = Math.min(totalPages, page + 1);
              setPage(p);
              fetchReport(p);
            }}
            disabled={page >= totalPages}
            className="flex items-center space-x-1 px-4 py-2 bg-[#171717] border border-neutral-800 text-xs uppercase tracking-wider text-gray-400 hover:text-white disabled:opacity-30"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
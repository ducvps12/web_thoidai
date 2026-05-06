import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as XLSX from 'xlsx';
import {
  Search, X, CheckCircle, XCircle, Clock, DollarSign, TrendingUp,
  ArrowUpRight, Wallet, FileDown, RefreshCw, CreditCard, Link2, Calendar,
  BarChart2,
} from 'lucide-react';
import {
  fetchAdminDeposits, fetchDepositStats, approveDeposit,
  fetchBankConfig, fetchRevenue,
  type DepositOrder, type DepositStats,
} from '@/lib/api';
import { Pagination, PerPageSelector } from './shared';

type RevenueView = 'daily' | 'weekly' | 'monthly';

function fmtVND(n: number) {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return n.toLocaleString('vi-VN');
}

export default function DepositsTab() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(20);
  const [revenueView, setRevenueView] = useState<RevenueView>('daily');
  const queryClient = useQueryClient();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-deposits', search, statusFilter, page, perPage],
    queryFn: () => fetchAdminDeposits({ search: search || undefined, status: statusFilter, page, limit: perPage }),
  });

  const { data: stats } = useQuery({
    queryKey: ['deposit-stats'],
    queryFn: fetchDepositStats,
  });

  const { data: bankConfig } = useQuery({
    queryKey: ['bank-config'],
    queryFn: fetchBankConfig,
    staleTime: 300000,
  });

  const { data: revenue } = useQuery({
    queryKey: ['deposit-revenue'],
    queryFn: fetchRevenue,
    staleTime: 60000,
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: number }) => approveDeposit(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-deposits'] });
      queryClient.invalidateQueries({ queryKey: ['deposit-stats'] });
      queryClient.invalidateQueries({ queryKey: ['deposit-revenue'] });
    },
  });

  const deposits = data?.data || [];
  const totalDeposits = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  const handleSearch = (v: string) => { setSearch(v); setPage(1); };
  const handleStatus = (v: string) => { setStatusFilter(v); setPage(1); };
  const handlePerPage = (v: number) => { setPerPage(v); setPage(1); };

  const formatVND = (n: number) => n.toLocaleString('vi-VN');

  const handleExportExcel = () => {
    if (!deposits.length) return;
    const rows = deposits.map((d: DepositOrder) => ({
      'ID': d.id,
      'Username': d.username || '',
      'UID': d.user_id,
      'Nội dung CK': d.transfer_code,
      'Số tiền': d.amount,
      'Trạng thái': d.status === 1 ? 'Thành công' : 'Đang chờ',
      'Thời gian': new Date(d.created_at).toLocaleString('vi-VN'),
      'Ref': d.refNo || '',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Dòng tiền');
    XLSX.writeFile(wb, `dong-tien_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // Revenue chart data
  const chartData = revenueView === 'daily'
    ? (revenue?.daily || []).map(d => ({ label: d.date?.slice(5) || '', value: d.total, count: d.count }))
    : revenueView === 'weekly'
      ? (revenue?.weekly || []).map(d => ({ label: d.week_start?.slice(5) || `W${d.week}`, value: d.total, count: d.count }))
      : (revenue?.monthly || []).map(d => ({ label: d.month || '', value: d.total, count: d.count }));

  const maxChart = Math.max(...chartData.map(d => d.value), 1);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">Quản lý dòng tiền</h2>
          <p className="mt-1 text-sm text-muted-foreground">Theo dõi tất cả giao dịch nạp tiền</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => refetch()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <RefreshCw size={14} /> Làm mới
          </button>
          <button onClick={handleExportExcel} disabled={!deposits.length}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-500 hover:bg-emerald-500/20 transition-colors disabled:opacity-40"
          >
            <FileDown size={14} /> Xuất Excel
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}
            className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
                <DollarSign size={20} className="text-emerald-500" />
              </div>
              <ArrowUpRight size={16} className="text-emerald-500" />
            </div>
            <p className="text-xs text-muted-foreground">Tổng doanh thu</p>
            <p className="font-display text-xl font-bold text-foreground">{formatVND(stats.totalAmount)}đ</p>
            <p className="mt-1 text-xs text-muted-foreground">{stats.totalDeposits} giao dịch thành công</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <TrendingUp size={20} className="text-primary" />
              </div>
              <ArrowUpRight size={16} className="text-primary" />
            </div>
            <p className="text-xs text-muted-foreground">Hôm nay</p>
            <p className="font-display text-xl font-bold text-foreground">{formatVND(stats.todayAmount)}đ</p>
            <p className="mt-1 text-xs text-muted-foreground">{stats.todayDeposits} giao dịch</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="rounded-2xl border border-yellow-500/30 bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-500/10">
                <Clock size={20} className="text-yellow-500" />
              </div>
              <span className="text-xs font-semibold text-yellow-500">{stats.pendingCount}</span>
            </div>
            <p className="text-xs text-muted-foreground">Đang chờ</p>
            <p className="font-display text-xl font-bold text-foreground">{formatVND(stats.pendingAmount)}đ</p>
            <p className="mt-1 text-xs text-muted-foreground">{stats.pendingCount} đơn chờ xử lý</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10">
                <Wallet size={20} className="text-purple-400" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">Tổng giao dịch</p>
            <p className="font-display text-xl font-bold text-foreground">{totalDeposits}</p>
            <p className="mt-1 text-xs text-muted-foreground">Tất cả trạng thái</p>
          </motion.div>
        </div>
      )}

      {/* Bank Config + Revenue Chart */}
      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        {/* Bank Config Panel */}
        {bankConfig && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard size={18} className="text-primary" />
              <h3 className="font-display text-sm font-bold text-foreground">Cấu hình ngân hàng</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Ngân hàng</span>
                <span className="font-display text-sm font-semibold text-foreground">{bankConfig.bank}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Chủ TK</span>
                <span className="text-sm font-medium text-foreground">{bankConfig.accountName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Số TK</span>
                <span className="font-mono text-sm font-semibold text-primary">{bankConfig.accountNumber}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Auto-check</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Mỗi {bankConfig.autoCheckInterval}s
                </span>
              </div>
              <div className="pt-2 border-t border-border">
                <div className="flex items-center gap-2 mb-1">
                  <Link2 size={12} className="text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">API Cron URL</span>
                </div>
                <code className="block rounded-lg bg-muted px-3 py-2 text-[11px] text-foreground break-all font-mono select-all">
                  {bankConfig.cronUrl}
                </code>
              </div>
            </div>
          </motion.div>
        )}

        {/* Revenue Chart */}
        {revenue && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BarChart2 size={18} className="text-primary" />
                <h3 className="font-display text-sm font-bold text-foreground">Doanh thu</h3>
              </div>
              <div className="flex gap-1">
                {([['daily', 'Ngày'], ['weekly', 'Tuần'], ['monthly', 'Tháng']] as [RevenueView, string][]).map(([key, label]) => (
                  <button key={key} onClick={() => setRevenueView(key)}
                    className={`rounded-lg px-3 py-1 text-[11px] font-medium transition-colors ${revenueView === key
                      ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}
                  >{label}</button>
                ))}
              </div>
            </div>

            {/* Summary row */}
            <div className="mb-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-emerald-500/5 p-3 text-center">
                <p className="text-[10px] text-muted-foreground">Hôm nay</p>
                <p className="font-display text-sm font-bold text-emerald-500">{fmtVND(revenue.summary.today)}đ</p>
              </div>
              <div className="rounded-xl bg-blue-500/5 p-3 text-center">
                <p className="text-[10px] text-muted-foreground">7 ngày</p>
                <p className="font-display text-sm font-bold text-blue-400">{fmtVND(revenue.summary.week7)}đ</p>
              </div>
              <div className="rounded-xl bg-violet-500/5 p-3 text-center">
                <p className="text-[10px] text-muted-foreground">30 ngày</p>
                <p className="font-display text-sm font-bold text-violet-400">{fmtVND(revenue.summary.month30)}đ</p>
              </div>
            </div>

            {/* Bar chart */}
            {chartData.length > 0 ? (
              <div>
                <div className="flex items-end gap-0.5" style={{ height: 90 }}>
                  {chartData.map((d, i) => (
                    <div key={i} className="group relative flex-1 flex flex-col items-center justify-end" style={{ height: 90 }}>
                      <div
                        className="w-full rounded-t-sm bg-primary opacity-70 transition-all group-hover:opacity-100"
                        style={{ height: `${Math.max(2, (d.value / maxChart) * 70)}px` }}
                      />
                      <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col items-center z-10 pointer-events-none">
                        <div className="rounded-lg bg-popover border border-border px-2 py-1 shadow-lg text-[10px] text-foreground font-semibold whitespace-nowrap">
                          {fmtVND(d.value)}đ ({d.count} GD)
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-1 flex justify-between text-[9px] text-muted-foreground">
                  <span>{chartData[0]?.label}</span>
                  <span>{chartData[chartData.length - 1]?.label}</span>
                </div>
              </div>
            ) : (
              <p className="py-8 text-center text-xs text-muted-foreground">Chưa có dữ liệu</p>
            )}
          </motion.div>
        )}
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-3 rounded-xl border border-border bg-card px-4 py-2.5">
          <Search size={18} className="text-muted-foreground" />
          <input
            value={search}
            onChange={e => handleSearch(e.target.value)}
            placeholder="Tìm theo username, mã chuyển khoản..."
            className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          {search && (
            <button onClick={() => handleSearch('')} className="text-muted-foreground hover:text-foreground">
              <X size={16} />
            </button>
          )}
        </div>
        <div className="flex gap-2">
          {[{ key: 'all', label: 'Tất cả' }, { key: 'success', label: 'Thành công' }, { key: 'pending', label: 'Đang chờ' }].map(f => (
            <button
              key={f.key}
              onClick={() => handleStatus(f.key)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${statusFilter === f.key ? 'gradient-fire text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary'
                }`}
            >{f.label}</button>
          ))}
        </div>
        <PerPageSelector perPage={perPage} onChange={handlePerPage} />
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="py-20 text-center text-muted-foreground">Đang tải...</div>
      ) : deposits.length === 0 ? (
        <div className="py-20 text-center text-muted-foreground">Không có giao dịch nào.</div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">ID</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">User</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Nội dung CK</th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Số tiền</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Trạng thái</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Thời gian</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Ref</th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {deposits.map((d: DepositOrder) => (
                  <tr key={d.id} className="border-b border-border/50 transition-colors hover:bg-muted/30">
                    <td className="px-4 py-3 text-muted-foreground">#{d.id}</td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-foreground">{d.username || '—'}</p>
                        <p className="text-xs text-muted-foreground">UID: {d.user_id}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground max-w-[200px] truncate" title={d.transfer_code}>
                      {d.transfer_code}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-display font-semibold text-foreground">{formatVND(d.amount)}đ</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${d.status === 1
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400'
                        }`}>
                        {d.status === 1 ? 'Thành công' : 'Đang chờ'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(d.created_at).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground max-w-[120px] truncate" title={d.refNo}>
                      {d.refNo || '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {d.status === 0 && (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => { if (confirm(`Duyệt đơn #${d.id} — Cộng ${formatVND(d.amount)} cash cho ${d.username}?`)) approveMutation.mutate({ id: d.id, status: 1 }); }}
                            disabled={approveMutation.isPending}
                            className="rounded-lg p-1.5 text-emerald-500 transition-colors hover:bg-emerald-500/10"
                            title="Duyệt (cộng cash)"
                          >
                            <CheckCircle size={16} />
                          </button>
                          <button
                            onClick={() => { if (confirm(`Từ chối đơn #${d.id}?`)) approveMutation.mutate({ id: d.id, status: -1 }); }}
                            disabled={approveMutation.isPending}
                            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                            title="Từ chối (xóa đơn)"
                          >
                            <XCircle size={16} />
                          </button>
                        </div>
                      )}
                      {d.status === 1 && (
                        <span className="text-xs text-muted-foreground">Đã xử lý</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={totalPages} total={totalDeposits} perPage={perPage} onPageChange={setPage} label="giao dịch" />
        </>
      )}
    </div>
  );
}

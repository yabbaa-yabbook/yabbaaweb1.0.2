import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  Shield,
  Users,
  Store,
  CreditCard,
  ArrowLeftRight,
  Mail,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Trash2,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  Calendar,
  Search,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface User {
  id: string;
  email: string;
  wallet_address: string | null;
  username: string | null;
  is_merchant: boolean;
  is_admin: boolean;
  member_since: string;
  total_transactions: number;
}

interface Merchant {
  id: string;
  business_name: string;
  owner_name: string;
  email: string;
  phone: string;
  city: string;
  category: string;
  status: string;
  rating: number;
  created_at: string;
}

interface PresalePurchase {
  id: string;
  amount: number;
  currency: string;
  tokens_received: number;
  status: string;
  transaction_hash: string | null;
  created_at: string;
  user_email?: string;
}

interface Transaction {
  id: string;
  transaction_type: string;
  amount: number;
  from_address: string | null;
  to_address: string | null;
  tx_hash: string | null;
  status: string;
  timestamp: string;
}

interface NewsletterSub {
  id: string;
  email: string;
  is_active: boolean;
  subscribed_at: string;
}

interface Stats {
  totalUsers: number;
  totalMerchants: number;
  pendingMerchants: number;
  approvedMerchants: number;
  totalPresalePurchases: number;
  totalRaised: number;
  totalTransactions: number;
  newsletterSubs: number;
}

type TabType = 'overview' | 'users' | 'merchants' | 'presale' | 'transactions' | 'newsletter';

export default function Admin() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [presalePurchases, setPresalePurchases] = useState<PresalePurchase[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [newsletterSubs, setNewsletterSubs] = useState<NewsletterSub[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  useEffect(() => {
    checkAdminStatus();
  }, [user]);

  useEffect(() => {
    if (isAdmin) {
      loadAllData();
    }
  }, [isAdmin]);

  const checkAdminStatus = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from('user_profiles')
      .select('is_admin')
      .eq('id', user.id)
      .maybeSingle();

    setIsAdmin(data?.is_admin || false);
    setLoading(false);
  };

  const loadAllData = async () => {
    setRefreshing(true);
    await Promise.all([
      loadStats(),
      loadUsers(),
      loadMerchants(),
      loadPresalePurchases(),
      loadTransactions(),
      loadNewsletterSubs()
    ]);
    setRefreshing(false);
  };

  const loadStats = async () => {
    const [
      { count: totalUsers },
      { count: totalMerchants },
      { count: pendingMerchants },
      { count: approvedMerchants },
      { count: totalPresalePurchases },
      { data: presaleData },
      { count: totalTransactions },
      { count: newsletterSubs }
    ] = await Promise.all([
      supabase.from('user_profiles').select('*', { count: 'exact', head: true }),
      supabase.from('merchants').select('*', { count: 'exact', head: true }),
      supabase.from('merchants').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('merchants').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
      supabase.from('presale_purchases').select('*', { count: 'exact', head: true }),
      supabase.from('presales').select('total_raised').maybeSingle(),
      supabase.from('transactions').select('*', { count: 'exact', head: true }),
      supabase.from('newsletter_subscribers').select('*', { count: 'exact', head: true })
    ]);

    setStats({
      totalUsers: totalUsers || 0,
      totalMerchants: totalMerchants || 0,
      pendingMerchants: pendingMerchants || 0,
      approvedMerchants: approvedMerchants || 0,
      totalPresalePurchases: totalPresalePurchases || 0,
      totalRaised: presaleData?.total_raised || 0,
      totalTransactions: totalTransactions || 0,
      newsletterSubs: newsletterSubs || 0
    });
  };

  const loadUsers = async () => {
    const { data } = await supabase
      .from('user_profiles')
      .select('id, email, wallet_address, username, is_merchant, is_admin, member_since, total_transactions')
      .order('member_since', { ascending: false });
    setUsers(data || []);
  };

  const loadMerchants = async () => {
    const { data } = await supabase
      .from('merchants')
      .select('*')
      .order('created_at', { ascending: false });
    setMerchants(data || []);
  };

  const loadPresalePurchases = async () => {
    const { data } = await supabase
      .from('presale_purchases')
      .select('*')
      .order('created_at', { ascending: false });
    setPresalePurchases(data || []);
  };

  const loadTransactions = async () => {
    const { data } = await supabase
      .from('transactions')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(100);
    setTransactions(data || []);
  };

  const loadNewsletterSubs = async () => {
    const { data } = await supabase
      .from('newsletter_subscribers')
      .select('*')
      .order('subscribed_at', { ascending: false });
    setNewsletterSubs(data || []);
  };

  const updateMerchantStatus = async (id: string, status: string) => {
    await supabase
      .from('merchants')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id);
    loadMerchants();
    loadStats();
  };

  const deleteMerchant = async (id: string) => {
    if (confirm('Bu isletmeyi silmek istediginizden emin misiniz?')) {
      await supabase.from('merchants').delete().eq('id', id);
      loadMerchants();
      loadStats();
    }
  };

  const toggleUserAdmin = async (userId: string, currentStatus: boolean) => {
    await supabase
      .from('user_profiles')
      .update({ is_admin: !currentStatus })
      .eq('id', userId);
    loadUsers();
  };

  const deleteNewsletterSub = async (id: string) => {
    await supabase.from('newsletter_subscribers').delete().eq('id', id);
    loadNewsletterSubs();
    loadStats();
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredMerchants = merchants.filter(m => {
    const matchesSearch = m.business_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || m.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredUsers = users.filter(u =>
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.wallet_address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Giris Yapmaniz Gerekiyor</h2>
          <p className="text-slate-400">Admin paneline erismek icin lutfen giris yapin.</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Erisim Engellendi</h2>
          <p className="text-slate-400">Bu sayfaya erisim yetkiniz bulunmamaktadir.</p>
        </div>
      </div>
    );
  }

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Genel Bakis', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'users', label: 'Kullanicilar', icon: <Users className="w-4 h-4" /> },
    { id: 'merchants', label: 'Isletmeler', icon: <Store className="w-4 h-4" /> },
    { id: 'presale', label: 'Presale', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'transactions', label: 'Islemler', icon: <ArrowLeftRight className="w-4 h-4" /> },
    { id: 'newsletter', label: 'Bulten', icon: <Mail className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-screen bg-slate-900 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-amber-500" />
            <h1 className="text-3xl font-bold text-white">Admin Paneli</h1>
          </div>
          <button
            onClick={loadAllData}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-white transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Yenile
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-8 bg-slate-800/50 p-2 rounded-xl">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-amber-500 text-slate-900 font-medium'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              icon={<Users className="w-6 h-6" />}
              label="Toplam Kullanici"
              value={stats.totalUsers}
              color="blue"
            />
            <StatCard
              icon={<Store className="w-6 h-6" />}
              label="Toplam Isletme"
              value={stats.totalMerchants}
              subValue={`${stats.pendingMerchants} beklemede`}
              color="green"
            />
            <StatCard
              icon={<CreditCard className="w-6 h-6" />}
              label="Presale Satislari"
              value={stats.totalPresalePurchases}
              subValue={`$${stats.totalRaised.toLocaleString()} toplandi`}
              color="amber"
            />
            <StatCard
              icon={<Mail className="w-6 h-6" />}
              label="Bulten Aboneleri"
              value={stats.newsletterSubs}
              color="cyan"
            />
          </div>
        )}

        {activeTab === 'users' && (
          <div className="bg-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-700">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Kullanici ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-700/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Email</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Kullanici Adi</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Cuzdan</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Islem Sayisi</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Uyelik</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Admin</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Islemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {filteredUsers.map(u => (
                    <tr key={u.id} className="hover:bg-slate-700/30">
                      <td className="px-4 py-3 text-sm text-white">{u.email || '-'}</td>
                      <td className="px-4 py-3 text-sm text-slate-300">{u.username || '-'}</td>
                      <td className="px-4 py-3 text-sm text-slate-300 font-mono">
                        {u.wallet_address ? `${u.wallet_address.slice(0, 6)}...${u.wallet_address.slice(-4)}` : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-300">{u.total_transactions}</td>
                      <td className="px-4 py-3 text-sm text-slate-300">{formatDate(u.member_since)}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs ${u.is_admin ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-600 text-slate-400'}`}>
                          {u.is_admin ? 'Admin' : 'Kullanici'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggleUserAdmin(u.id, u.is_admin)}
                          className="text-sm text-amber-400 hover:text-amber-300"
                        >
                          {u.is_admin ? 'Admin Kaldir' : 'Admin Yap'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredUsers.length === 0 && (
                <div className="p-8 text-center text-slate-400">Kullanici bulunamadi</div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'merchants' && (
          <div className="bg-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-700 flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Isletme ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-amber-500"
              >
                <option value="all">Tum Durumlar</option>
                <option value="pending">Beklemede</option>
                <option value="approved">Onaylandi</option>
                <option value="rejected">Reddedildi</option>
              </select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-700/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Isletme</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Sahip</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Sehir</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Kategori</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Puan</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Durum</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Tarih</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Islemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {filteredMerchants.map(m => (
                    <tr key={m.id} className="hover:bg-slate-700/30">
                      <td className="px-4 py-3">
                        <div>
                          <div className="text-sm font-medium text-white">{m.business_name}</div>
                          <div className="text-xs text-slate-400">{m.email}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-300">{m.owner_name}</td>
                      <td className="px-4 py-3 text-sm text-slate-300">{m.city}</td>
                      <td className="px-4 py-3 text-sm text-slate-300">{m.category}</td>
                      <td className="px-4 py-3 text-sm text-amber-400">{m.rating}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={m.status} />
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-300">{formatDate(m.created_at)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {m.status === 'pending' && (
                            <>
                              <button
                                onClick={() => updateMerchantStatus(m.id, 'approved')}
                                className="p-1 text-green-400 hover:text-green-300"
                                title="Onayla"
                              >
                                <CheckCircle className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => updateMerchantStatus(m.id, 'rejected')}
                                className="p-1 text-red-400 hover:text-red-300"
                                title="Reddet"
                              >
                                <XCircle className="w-5 h-5" />
                              </button>
                            </>
                          )}
                          {m.status === 'approved' && (
                            <button
                              onClick={() => updateMerchantStatus(m.id, 'pending')}
                              className="p-1 text-amber-400 hover:text-amber-300"
                              title="Beklet"
                            >
                              <Clock className="w-5 h-5" />
                            </button>
                          )}
                          <button
                            onClick={() => setExpandedRow(expandedRow === m.id ? null : m.id)}
                            className="p-1 text-slate-400 hover:text-white"
                            title="Detay"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => deleteMerchant(m.id)}
                            className="p-1 text-red-400 hover:text-red-300"
                            title="Sil"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredMerchants.length === 0 && (
                <div className="p-8 text-center text-slate-400">Isletme bulunamadi</div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'presale' && (
          <div className="bg-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-700">
              <h3 className="text-lg font-semibold text-white">Presale Satin Alimlar</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-700/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Miktar</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Para Birimi</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Token</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Durum</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">TX Hash</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Tarih</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {presalePurchases.map(p => (
                    <tr key={p.id} className="hover:bg-slate-700/30">
                      <td className="px-4 py-3 text-sm text-slate-300 font-mono">{p.id.slice(0, 8)}...</td>
                      <td className="px-4 py-3 text-sm text-white font-medium">${p.amount}</td>
                      <td className="px-4 py-3 text-sm text-slate-300">{p.currency}</td>
                      <td className="px-4 py-3 text-sm text-amber-400">{p.tokens_received?.toLocaleString()} YAB</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-300 font-mono">
                        {p.transaction_hash ? `${p.transaction_hash.slice(0, 10)}...` : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-300">{formatDate(p.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {presalePurchases.length === 0 && (
                <div className="p-8 text-center text-slate-400">Henuz presale satisi yok</div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'transactions' && (
          <div className="bg-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-700">
              <h3 className="text-lg font-semibold text-white">Son Islemler</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-700/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Tip</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Miktar</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Kimden</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Kime</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">TX Hash</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Durum</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Tarih</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {transactions.map(tx => (
                    <tr key={tx.id} className="hover:bg-slate-700/30">
                      <td className="px-4 py-3 text-sm text-white capitalize">{tx.transaction_type}</td>
                      <td className="px-4 py-3 text-sm text-amber-400 font-medium">{tx.amount?.toLocaleString()} YAB</td>
                      <td className="px-4 py-3 text-sm text-slate-300 font-mono">
                        {tx.from_address ? `${tx.from_address.slice(0, 6)}...${tx.from_address.slice(-4)}` : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-300 font-mono">
                        {tx.to_address ? `${tx.to_address.slice(0, 6)}...${tx.to_address.slice(-4)}` : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-300 font-mono">
                        {tx.tx_hash ? `${tx.tx_hash.slice(0, 10)}...` : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={tx.status} />
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-300">{formatDate(tx.timestamp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {transactions.length === 0 && (
                <div className="p-8 text-center text-slate-400">Henuz islem yok</div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'newsletter' && (
          <div className="bg-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-700">
              <h3 className="text-lg font-semibold text-white">Bulten Aboneleri</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-700/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Email</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Durum</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Abone Tarihi</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">Islemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {newsletterSubs.map(sub => (
                    <tr key={sub.id} className="hover:bg-slate-700/30">
                      <td className="px-4 py-3 text-sm text-white">{sub.email}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs ${sub.is_active ? 'bg-green-500/20 text-green-400' : 'bg-slate-600 text-slate-400'}`}>
                          {sub.is_active ? 'Aktif' : 'Pasif'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-300">{formatDate(sub.subscribed_at)}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => deleteNewsletterSub(sub.id)}
                          className="p-1 text-red-400 hover:text-red-300"
                          title="Sil"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {newsletterSubs.length === 0 && (
                <div className="p-8 text-center text-slate-400">Henuz abone yok</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, subValue, color }: {
  icon: React.ReactNode;
  label: string;
  value: number;
  subValue?: string;
  color: 'blue' | 'green' | 'amber' | 'cyan';
}) {
  const colors = {
    blue: 'bg-blue-500/20 text-blue-400',
    green: 'bg-green-500/20 text-green-400',
    amber: 'bg-amber-500/20 text-amber-400',
    cyan: 'bg-cyan-500/20 text-cyan-400'
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6">
      <div className={`w-12 h-12 rounded-lg ${colors[color]} flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value.toLocaleString()}</div>
      <div className="text-sm text-slate-400">{label}</div>
      {subValue && <div className="text-xs text-slate-500 mt-1">{subValue}</div>}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: 'bg-amber-500/20 text-amber-400',
    approved: 'bg-green-500/20 text-green-400',
    rejected: 'bg-red-500/20 text-red-400',
    completed: 'bg-green-500/20 text-green-400',
    failed: 'bg-red-500/20 text-red-400',
    active: 'bg-blue-500/20 text-blue-400'
  };

  const labels: Record<string, string> = {
    pending: 'Beklemede',
    approved: 'Onaylandi',
    rejected: 'Reddedildi',
    completed: 'Tamamlandi',
    failed: 'Basarisiz',
    active: 'Aktif'
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs ${styles[status] || 'bg-slate-600 text-slate-400'}`}>
      {labels[status] || status}
    </span>
  );
}

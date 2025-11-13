import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Wallet, 
  Plus, 
  Search, 
  Filter, 
  Grid3X3, 
  List, 
  Send, 
  Download, 
  Settings, 
  Eye,
  TrendingUp,
  TrendingDown,
  Bitcoin,
  Hexagon,
  Circle,
  Copy,
  ExternalLink,
  MoreVertical,
  PieChart,
  BarChart3,
  Shield,
  Clock
} from 'lucide-react';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

// Mock data - replace with real data from your wallet service
interface WalletData {
  id: string;
  name: string;
  address: string;
  network: 'ethereum' | 'bitcoin' | 'solana' | 'polygon';
  balance: number;
  balanceUSD: number;
  change24h: number;
  lastActivity: string;
  color: string;
  isHardware: boolean;
}

const mockWallets: WalletData[] = [
  {
    id: '1',
    name: 'Main Ethereum Wallet',
    address: '0x1234567890abcdef1234567890abcdef12345678',
    network: 'ethereum',
    balance: 2.45,
    balanceUSD: 4523.67,
    change24h: 2.3,
    lastActivity: '2 hours ago',
    color: 'from-blue-500 to-purple-600',
    isHardware: false
  },
  {
    id: '2',
    name: 'Bitcoin Savings',
    address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    network: 'bitcoin',
    balance: 0.15,
    balanceUSD: 6750.00,
    change24h: -1.2,
    lastActivity: '1 day ago',
    color: 'from-orange-500 to-yellow-600',
    isHardware: true
  },
  {
    id: '3',
    name: 'Solana DeFi',
    address: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
    network: 'solana',
    balance: 125.5,
    balanceUSD: 2890.75,
    change24h: 5.7,
    lastActivity: '30 minutes ago',
    color: 'from-purple-500 to-pink-600',
    isHardware: false
  },
  {
    id: '4',
    name: 'Polygon Gaming',
    address: '0xabcdef1234567890abcdef1234567890abcdef12',
    network: 'polygon',
    balance: 850.0,
    balanceUSD: 765.50,
    change24h: 0.5,
    lastActivity: '5 hours ago',
    color: 'from-purple-600 to-indigo-600',
    isHardware: false
  }
];

const networkIcons = {
  ethereum: <Hexagon className="w-5 h-5" />,
  bitcoin: <Bitcoin className="w-5 h-5" />,
  solana: <Circle className="w-5 h-5" />,
  polygon: <Circle className="w-5 h-5" />
};

const networkColors = {
  ethereum: 'bg-blue-500',
  bitcoin: 'bg-orange-500',
  solana: 'bg-purple-500',
  polygon: 'bg-purple-600'
};

const Wallets = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [wallets, setWallets] = useState<WalletData[]>(mockWallets);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedNetwork, setSelectedNetwork] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'balance' | 'name' | 'activity'>('balance');

  // Calculate total portfolio value
  const totalPortfolioValue = wallets.reduce((sum, wallet) => sum + wallet.balanceUSD, 0);
  const totalChange24h = wallets.reduce((sum, wallet) => sum + (wallet.balanceUSD * wallet.change24h / 100), 0);
  const totalChangePercent = (totalChange24h / totalPortfolioValue) * 100;

  // Filter and sort wallets
  const filteredWallets = wallets
    .filter(wallet => {
      const matchesSearch = wallet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           wallet.address.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesNetwork = selectedNetwork === 'all' || wallet.network === selectedNetwork;
      return matchesSearch && matchesNetwork;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'balance':
          return b.balanceUSD - a.balanceUSD;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'activity':
          return new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime();
        default:
          return 0;
      }
    });

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const WalletCard = ({ wallet }: { wallet: WalletData }) => {

    return (
      <Card className="vdex-card hover:border-[#E66B2D] transition-all duration-300 group">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${wallet.color} flex items-center justify-center`}>
                <div className={`w-6 h-6 rounded-full ${networkColors[wallet.network]} flex items-center justify-center text-white`}>
                  {networkIcons[wallet.network]}
                </div>
              </div>
              <div>
                <h3 className="text-white font-semibold flex items-center gap-2">
                  {wallet.name}
                  {wallet.isHardware && <Shield className="w-4 h-4 text-[#E66B2D]" />}
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-[#B3B3B3] text-sm font-mono">
                    {truncateAddress(wallet.address)}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 hover:bg-[rgba(230,107,45,0.1)]"
                    onClick={() => copyToClipboard(wallet.address)}
                  >
                    <Copy className="w-3 h-3 text-[#B3B3B3]" />
                  </Button>
                </div>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreVertical className="w-4 h-4 text-[#B3B3B3]" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-[rgba(25,25,25,0.95)] border-[rgba(230,107,45,0.2)]">
                <DropdownMenuItem className="text-white hover:bg-[rgba(230,107,45,0.1)]">
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem className="text-white hover:bg-[rgba(230,107,45,0.1)]">
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem className="text-white hover:bg-[rgba(230,107,45,0.1)]">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View on Explorer
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-4">
            <div>
              <div className="text-2xl font-bold text-white">
                {wallet.balance} {wallet.network.toUpperCase()}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#B3B3B3]">
                  ${wallet.balanceUSD.toLocaleString()}
                </span>
                <span className={`text-sm flex items-center gap-1 ${
                  wallet.change24h >= 0 ? 'text-green-500' : 'text-red-500'
                }`}>
                  {wallet.change24h >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {Math.abs(wallet.change24h)}%
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-[#B3B3B3]">
              <Clock className="w-4 h-4" />
              Last used: {wallet.lastActivity}
            </div>

            <div className="flex gap-2">
              <Button size="sm" className="bg-[#E66B2D] hover:bg-[#FF7F3E] text-white flex-1">
                <Send className="w-4 h-4 mr-2" />
                Send
              </Button>
              <Button size="sm" variant="outline" className="border-[#E66B2D] text-[#E66B2D] hover:bg-[rgba(230,107,45,0.1)] flex-1">
                <Download className="w-4 h-4 mr-2" />
                Receive
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:bg-[rgba(230,107,45,0.1)]"
                onClick={() => navigate(`/wallet-details/${wallet.id}`)}
              >
                <Eye className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const WalletListItem = ({ wallet }: { wallet: WalletData }) => {

    return (
      <Card className="vdex-card hover:border-[#E66B2D] transition-all duration-300">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${wallet.color} flex items-center justify-center`}>
                <div className={`w-5 h-5 rounded-full ${networkColors[wallet.network]} flex items-center justify-center text-white`}>
                  {networkIcons[wallet.network]}
                </div>
              </div>
              <div>
                <h3 className="text-white font-semibold flex items-center gap-2">
                  {wallet.name}
                  {wallet.isHardware && <Shield className="w-4 h-4 text-[#E66B2D]" />}
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-[#B3B3B3] text-sm font-mono">
                    {truncateAddress(wallet.address)}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 hover:bg-[rgba(230,107,45,0.1)]"
                    onClick={() => copyToClipboard(wallet.address)}
                  >
                    <Copy className="w-3 h-3 text-[#B3B3B3]" />
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className="text-white font-semibold">
                  {wallet.balance} {wallet.network.toUpperCase()}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#B3B3B3] text-sm">
                    ${wallet.balanceUSD.toLocaleString()}
                  </span>
                  <span className={`text-sm flex items-center gap-1 ${
                    wallet.change24h >= 0 ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {wallet.change24h >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {Math.abs(wallet.change24h)}%
                  </span>
                </div>
              </div>
              
              <div className="text-[#B3B3B3] text-sm">
                {wallet.lastActivity}
              </div>
              
              <div className="flex gap-2">
                <Button size="sm" className="bg-[#E66B2D] hover:bg-[#FF7F3E] text-white">
                  <Send className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="outline" className="border-[#E66B2D] text-[#E66B2D] hover:bg-[rgba(230,107,45,0.1)]">
                  <Download className="w-4 h-4" />
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:bg-[rgba(230,107,45,0.1)]"
                  onClick={() => navigate(`/wallet-details/${wallet.id}`)}
                >
                  <Eye className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">My Wallets</h1>
            <p className="text-[#B3B3B3]">Manage your cryptocurrency wallets across multiple networks</p>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              className="border-[#E66B2D] text-[#E66B2D] hover:bg-[rgba(230,107,45,0.1)]"
              onClick={() => navigate('/wallet-import')}
            >
              <Download className="w-4 h-4 mr-2" />
              Import Wallet
            </Button>
            <Button 
              className="bg-[#E66B2D] hover:bg-[#FF7F3E] text-white"
              onClick={() => navigate('/wallet-generation')}
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Wallet
            </Button>
          </div>
        </div>

        {/* Portfolio Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="vdex-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold">Total Portfolio Value</h3>
                <Wallet className="w-5 h-5 text-[#E66B2D]" />
              </div>
              <div className="space-y-2">
                <div className="text-2xl font-bold text-white">
                  ${totalPortfolioValue.toLocaleString()}
                </div>
                <div className={`flex items-center gap-2 text-sm ${
                  totalChangePercent >= 0 ? 'text-green-500' : 'text-red-500'
                }`}>
                  {totalChangePercent >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  {Math.abs(totalChangePercent).toFixed(2)}% (24h)
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="vdex-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold">Active Wallets</h3>
                <PieChart className="w-5 h-5 text-[#E66B2D]" />
              </div>
              <div className="space-y-2">
                <div className="text-2xl font-bold text-white">
                  {wallets.length}
                </div>
                <div className="text-sm text-[#B3B3B3]">
                  Across {new Set(wallets.map(w => w.network)).size} networks
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="vdex-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold">Security Score</h3>
                <Shield className="w-5 h-5 text-[#E66B2D]" />
              </div>
              <div className="space-y-2">
                <div className="text-2xl font-bold text-green-500">
                  85/100
                </div>
                <div className="text-sm text-[#B3B3B3]">
                  Good security rating
                </div>
              </div>
            </CardContent>
          </Card>
        </div>


        {/* Filters and Controls */}
        <Card className="vdex-card">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex gap-4 items-center w-full md:w-auto">
                <div className="relative flex-1 md:flex-none md:w-80">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#B3B3B3] w-4 h-4" />
                  <Input
                    placeholder="Search wallets..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white"
                  />
                </div>
                
                <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
                  <SelectTrigger className="w-40 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[rgba(25,25,25,0.95)] border-[rgba(230,107,45,0.2)]">
                    <SelectItem value="all" className="text-white">All Networks</SelectItem>
                    <SelectItem value="ethereum" className="text-white">Ethereum</SelectItem>
                    <SelectItem value="bitcoin" className="text-white">Bitcoin</SelectItem>
                    <SelectItem value="solana" className="text-white">Solana</SelectItem>
                    <SelectItem value="polygon" className="text-white">Polygon</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2 items-center">
                <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                  <SelectTrigger className="w-40 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[rgba(25,25,25,0.95)] border-[rgba(230,107,45,0.2)]">
                    <SelectItem value="balance" className="text-white">Sort by Balance</SelectItem>
                    <SelectItem value="name" className="text-white">Sort by Name</SelectItem>
                    <SelectItem value="activity" className="text-white">Sort by Activity</SelectItem>
                  </SelectContent>
                </Select>

                <div className="flex border border-[rgba(230,107,45,0.2)] rounded-lg overflow-hidden">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    className={`${viewMode === 'grid' ? 'bg-[#E66B2D] text-white' : 'text-[#B3B3B3] hover:bg-[rgba(230,107,45,0.1)]'} rounded-none`}
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid3X3 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="sm"
                    className={`${viewMode === 'list' ? 'bg-[#E66B2D] text-white' : 'text-[#B3B3B3] hover:bg-[rgba(230,107,45,0.1)]'} rounded-none`}
                    onClick={() => setViewMode('list')}
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Wallets Display */}
        {filteredWallets.length === 0 ? (
          <Card className="vdex-card">
            <CardContent className="p-12 text-center">
              <Wallet className="w-12 h-12 text-[#B3B3B3] mx-auto mb-4" />
              <h3 className="text-white font-semibold mb-2">No wallets found</h3>
              <p className="text-[#B3B3B3] mb-6">
                {searchTerm || selectedNetwork !== 'all' 
                  ? 'Try adjusting your search or filter criteria' 
                  : 'Create your first wallet to get started'}
              </p>
              <Button 
                className="bg-[#E66B2D] hover:bg-[#FF7F3E] text-white"
                onClick={() => navigate('/wallet-generation')}
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Wallet
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className={viewMode === 'grid' 
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
            : 'space-y-4'
          }>
            {filteredWallets.map(wallet => 
              viewMode === 'grid' 
                ? <WalletCard key={wallet.id} wallet={wallet} />
                : <WalletListItem key={wallet.id} wallet={wallet} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wallets;

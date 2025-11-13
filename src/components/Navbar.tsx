import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PanelLeft, User, LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { VdexRealWalletConnection } from './VdexRealWalletConnection';

interface NavbarProps {
  onSidebarToggle: () => void;
  sidebarOpen: boolean;
}

export const Navbar = ({ onSidebarToggle, sidebarOpen }: NavbarProps) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (!error) {
      navigate('/auth');
    }
  };

  const getUserInitials = () => {
    if (user?.user_metadata?.full_name) {
      const names = user.user_metadata.full_name.split(' ');
      return names.length > 1 
        ? `${names[0][0]}${names[1][0]}`.toUpperCase()
        : names[0][0].toUpperCase();
    }
    return user?.email?.[0]?.toUpperCase() || 'U';
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-16 bg-[rgba(15,15,15,0.7)] backdrop-blur-md border-b border-[rgba(230,107,45,0.1)] shadow-lg">
      <div className="flex items-center justify-between h-full px-4">
        {/* Left: Logo with Sidebar Toggle */}
        <div className="flex items-center space-x-3">
          <div className="relative group">
          <Button
            variant="ghost"
            size="icon"
            onClick={onSidebarToggle}
              className="text-white hover:bg-[rgba(230,107,45,0.15)] hover:text-[#E66B2D] transition-all duration-200 border border-transparent hover:border-[rgba(230,107,45,0.3)] rounded-lg"
              title="Toggle Sidebar Menu"
            >
              <PanelLeft 
                className={`h-5 w-5 transition-transform duration-200 ${
                  sidebarOpen ? 'rotate-180' : 'rotate-0'
                }`} 
              />
          </Button>
            {/* Hover tooltip */}
            <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2 py-1 text-xs text-white bg-[rgba(0,0,0,0.9)] rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
              Menu
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-[rgba(0,0,0,0.9)]"></div>
            </div>
            {/* Small indicator dot */}
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-[#E66B2D] rounded-full opacity-60"></div>
          </div>
          <Link to="/" className="text-2xl font-bold text-white">
            V-DEX
          </Link>
        </div>

        {/* Center: Navigation Links */}
        <div className="hidden md:flex items-center space-x-8">
          <Link 
            to="/" 
            className="text-[#B3B3B3] hover:text-[#E66B2D] transition-colors duration-200 font-medium"
          >
            Home
          </Link>
          <Link 
            to="/trading" 
            className="text-[#B3B3B3] hover:text-[#E66B2D] transition-colors duration-200 font-medium"
          >
            Trading
          </Link>
          <Link 
            to="/swap" 
            className="text-[#B3B3B3] hover:text-[#E66B2D] transition-colors duration-200 font-medium"
          >
            Swap
          </Link>
        </div>

        {/* Right: Authentication */}
        <div className="flex items-center space-x-4">
          {/* Connect Wallet Button - Always Visible */}
          <VdexRealWalletConnection />

          {/* User Authentication */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-10 w-10 border-2 border-[#E66B2D]">
                    <AvatarImage src={user.user_metadata?.avatar_url} />
                    <AvatarFallback className="bg-gradient-to-br from-[#E66B2D] to-[#FF7F3E] text-white font-semibold">
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent 
                className="w-56 bg-[rgba(25,25,25,0.95)] backdrop-blur-lg border border-[rgba(230,107,45,0.2)] shadow-xl"
                align="end"
              >
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-medium text-white">
                      {user.user_metadata?.full_name || 'User'}
                    </p>
                    <p className="w-[200px] truncate text-sm text-[#B3B3B3]">
                      {user.email}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator className="bg-[rgba(230,107,45,0.2)]" />
                <DropdownMenuItem 
                  className="text-[#B3B3B3] hover:text-white hover:bg-[rgba(230,107,45,0.1)] cursor-pointer"
                  onClick={() => navigate('/profile')}
                >
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-[rgba(230,107,45,0.2)]" />
                <DropdownMenuItem 
                  className="text-[#B3B3B3] hover:text-white hover:bg-[rgba(230,107,45,0.1)] cursor-pointer"
                  onClick={handleSignOut}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              onClick={() => navigate('/auth')}
              className="bg-gradient-to-r from-[#E66B2D] to-[#FF7F3E] hover:from-[#FF7F3E] hover:to-[#E66B2D] text-white rounded-2xl px-6 py-2 font-semibold transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              Sign In
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};

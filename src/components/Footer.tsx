
import { Wallet, Twitter } from "lucide-react";
import { Button } from "./ui/button";

const Footer = () => {
  return (
    <footer className="w-full py-12 mt-20 font-['Poppins']">
      <div className="container px-4">
        <div className="vdex-card p-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 logo-gradient rounded-lg flex items-center justify-center">
                  <Wallet className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-bold text-lg text-white">V-DEX</h3>
              </div>
              <p className="text-sm text-[#8E8E93]">
                Advanced DEX trading platform with AI-powered analytics and secure wallet management.
              </p>
              <div className="flex space-x-4">
                <Button variant="ghost" size="icon" className="text-[#8E8E93] hover:text-white">
                  <Twitter className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-white">Trading</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#features" className="text-sm text-[#8E8E93] hover:text-[#B1420A] transition-colors">
                    Spot Trading
                  </a>
                </li>
                <li>
                  <a href="#features" className="text-sm text-[#8E8E93] hover:text-[#B1420A] transition-colors">
                    Token Swapping
                  </a>
                </li>
                <li>
                  <a href="#features" className="text-sm text-[#8E8E93] hover:text-[#B1420A] transition-colors">
                    AMM Protocols
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-white">Wallets</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-sm text-[#8E8E93] hover:text-[#B1420A] transition-colors">
                    Hardware Wallets
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-[#8E8E93] hover:text-[#B1420A] transition-colors">
                    Hot Wallets
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-[#8E8E93] hover:text-[#B1420A] transition-colors">
                    AI Wallet Generation
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-white">Security</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-sm text-[#8E8E93] hover:text-[#B1420A] transition-colors">
                    KYC Verification
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-[#8E8E93] hover:text-[#B1420A] transition-colors">
                    AML Compliance
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-[#8E8E93] hover:text-[#B1420A] transition-colors">
                    Security Audit
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-[#2C2C2E]">
            <p className="text-sm text-[#8E8E93] text-center">
              © {new Date().getFullYear()} V-DEX Platform. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

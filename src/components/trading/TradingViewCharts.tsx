import React, { useState, useEffect, useRef } from 'react';

interface TradingViewChartsProps {
  symbols: string[];
}

declare global {
  interface Window {
    TradingView: any;
  }
}

const TradingViewCharts: React.FC<TradingViewChartsProps> = ({ symbols }) => {
  const [selectedSymbol, setSelectedSymbol] = useState(symbols[0] || 'BINANCE:BTCUSDT');
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<any>(null);

  // Load TradingView script only once
  useEffect(() => {
    const loadTradingViewScript = () => {
      // Check if script is already loaded
      if (window.TradingView) {
        setIsScriptLoaded(true);
        return;
      }

      // Check if script element already exists
      const existingScript = document.querySelector('script[src="https://s3.tradingview.com/tv.js"]');
      if (existingScript) {
        existingScript.addEventListener('load', () => setIsScriptLoaded(true));
        return;
      }

      // Create and load the script
      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/tv.js';
      script.async = true;
      script.onload = () => setIsScriptLoaded(true);
      script.onerror = () => console.error('Failed to load TradingView script');
      document.head.appendChild(script);
    };

    loadTradingViewScript();
  }, []);

  // Initialize or update the TradingView widget
  useEffect(() => {
    if (!isScriptLoaded || !containerRef.current || !window.TradingView) {
      return;
    }

    // Clear the container
    if (containerRef.current) {
      containerRef.current.innerHTML = '';
    }

    // Destroy existing widget
    if (widgetRef.current) {
      try {
        widgetRef.current.remove();
      } catch (error) {
        console.warn('Error removing TradingView widget:', error);
      }
    }

    // Create new widget
    try {
      widgetRef.current = new window.TradingView.widget({
        width: '100%',
        height: 400,
        symbol: selectedSymbol,
        interval: '30',
        timezone: 'Etc/UTC',
        theme: 'dark',
        style: '1',
        locale: 'en',
        toolbar_bg: '#1C1C1E',
        enable_publishing: false,
        allow_symbol_change: true,
        container_id: containerRef.current.id,
        hide_top_toolbar: false,
        hide_legend: false,
        hide_side_toolbar: false,
        save_image: false,
        studies: [
          'Volume@tv-basicstudies'
        ],
        overrides: {
          'paneProperties.background': '#1C1C1E',
          'paneProperties.vertGridProperties.color': '#2C2C2E',
          'paneProperties.horzGridProperties.color': '#2C2C2E',
          'symbolWatermarkProperties.transparency': 90,
          'scalesProperties.textColor': '#8E8E93',
          'mainSeriesProperties.candleStyle.wickUpColor': '#34C759',
          'mainSeriesProperties.candleStyle.wickDownColor': '#FF453A',
          'mainSeriesProperties.candleStyle.upColor': '#34C759',
          'mainSeriesProperties.candleStyle.downColor': '#FF453A',
          'volumePaneSize': 'medium',
        }
      });
    } catch (error) {
      console.error('Error creating TradingView widget:', error);
    }

    // Cleanup function
    return () => {
      if (widgetRef.current) {
        try {
          widgetRef.current.remove();
        } catch (error) {
          console.warn('Error during cleanup:', error);
        }
      }
    };
  }, [isScriptLoaded, selectedSymbol]);

  // Handle symbol change
  const handleSymbolChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedSymbol(event.target.value);
  };

  // Generate unique container ID
  const containerId = `tradingview-widget-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className="w-full">
      {/* Symbol Selector Dropdown */}
      <div className="mb-4">
        <select
          value={selectedSymbol}
          onChange={handleSymbolChange}
          className="border border-[#2C2C2E] rounded p-2 mb-4 bg-[#1C1C1E] text-white min-w-[200px] focus:outline-none focus:ring-2 focus:ring-[#E66B2D] focus:border-[#E66B2D]"
        >
          {symbols.map((symbol) => (
            <option key={symbol} value={symbol}>
              {symbol.replace('BINANCE:', '').replace('COINBASE:', '').replace(':', '/')}
            </option>
          ))}
        </select>
      </div>

      {/* TradingView Chart Container */}
      <div 
        ref={containerRef}
        id={containerId}
        className="w-full h-[400px] border border-[#2C2C2E] rounded-lg overflow-hidden bg-[#1C1C1E]"
      >
        {!isScriptLoaded && (
          <div className="w-full h-full flex items-center justify-center bg-[#1C1C1E]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#E66B2D] mx-auto mb-2"></div>
              <p className="text-[#8E8E93]">Loading TradingView Chart...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TradingViewCharts;

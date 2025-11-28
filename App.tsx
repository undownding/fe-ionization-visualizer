import React, { useState } from 'react';
import { AtomScene } from './components/Atom';
import { Atom } from 'lucide-react';

const App = () => {
  const [isIonized, setIsIonized] = useState(false);

  const handleIonize = () => {
    setIsIonized(true);
  };

  const handleReset = () => {
    setIsIonized(false);
  };

  return (
    <div className="w-full h-screen flex flex-col relative bg-slate-900 text-white">
      {/* 3D Scene Container */}
      <div className="absolute inset-0 z-0">
        <AtomScene isIonized={isIonized} />
      </div>

      {/* UI Overlay */}
      <div className="relative z-10 p-6 pointer-events-none flex flex-col justify-between h-full">
        
        {/* Header */}
        <header className="flex items-center space-x-3 bg-black/30 backdrop-blur-md p-4 rounded-xl border border-white/10 w-fit pointer-events-auto">
          <div className="p-2 bg-blue-500/20 rounded-lg">
            <Atom className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-red-400 bg-clip-text text-transparent">
              Iron (Fe) Ionization
            </h1>
            <p className="text-sm text-slate-300">Interactive 3D Schematic</p>
          </div>
        </header>

        {/* Info Panel & Controls */}
        <div className="flex flex-col md:flex-row items-end md:items-center justify-between gap-6">
          
          {/* Status Panel */}
          <div className="bg-black/40 backdrop-blur-md p-6 rounded-xl border border-white/10 max-w-md pointer-events-auto">
            <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-2">
              <span className="text-slate-400 text-sm uppercase tracking-wider">Current State</span>
              <span className={`text-xl font-bold ${isIonized ? 'text-red-400' : 'text-blue-400'}`}>
                {isIonized ? 'Cation (Fe+)' : 'Neutral Atom (Fe)'}
              </span>
            </div>
            
            <div className="space-y-2 text-sm text-slate-300">
              <div className="flex justify-between">
                <span>Protons:</span>
                <span className="font-mono text-white">26</span>
              </div>
              <div className="flex justify-between">
                <span>Electrons:</span>
                <span className={`font-mono transition-colors duration-500 ${isIonized ? 'text-red-400' : 'text-white'}`}>
                  {isIonized ? '25' : '26'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Net Charge:</span>
                <span className={`font-mono transition-colors duration-500 ${isIonized ? 'text-red-400' : 'text-blue-300'}`}>
                  {isIonized ? '+1' : '0'}
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-400 leading-relaxed">
              {isIonized 
                ? "Energy has been applied to remove a valence electron from the outermost shell (4s orbital), creating a positively charged ion."
                : "A neutral Iron atom has 26 electrons orbiting the nucleus. The outermost shell contains 2 valence electrons."}
            </p>
          </div>

          {/* Controls */}
          <div className="flex flex-col gap-3 pointer-events-auto">
             {!isIonized ? (
                <button
                  onClick={handleIonize}
                  className="group relative px-8 py-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-red-500/30 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                  <span className="relative flex items-center gap-2">
                    Ionize Atom
                    <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </span>
                </button>
             ) : (
                <button
                  onClick={handleReset}
                  className="px-8 py-4 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-xl transition-colors border border-white/10"
                >
                  Reset Simulation
                </button>
             )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;
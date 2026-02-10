
import React, { useState, useCallback, useRef } from 'react';
import { CharacterRole, AppStatus, CharacterOption } from './types';
import { CHARACTER_OPTIONS } from './constants';
import { morphImage, editMorphedImage } from './services/geminiService';
import { 
  Shield, 
  Skull, 
  Upload, 
  Zap, 
  RefreshCw, 
  AlertCircle, 
  Download,
  Wand2,
  ChevronRight,
  Sparkles,
  User,
  Info
} from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>('IDLE');
  const [role, setRole] = useState<CharacterRole>(CharacterRole.RANGER);
  const [selectedCharId, setSelectedCharId] = useState<string>(CHARACTER_OPTIONS[0].id);
  const [showFace, setShowFace] = useState<boolean>(false);
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredCharacters = CHARACTER_OPTIONS.filter(c => c.role === role);
  const activeChar = CHARACTER_OPTIONS.find(c => c.id === selectedCharId) || filteredCharacters[0];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSourceImage(reader.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMorph = async () => {
    if (!sourceImage) {
      setError("Please upload a reference photo first!");
      return;
    }
    
    setStatus('GENERATING');
    setError(null);
    try {
      // Logic from prompt: Villains ignore "Show Face" (always adapt face)
      // We pass role and showFace to service which handles the specific wording
      const result = await morphImage(sourceImage, activeChar.name, role, showFace);
      setResultImage(result);
      setStatus('IDLE');
    } catch (err: any) {
      setError(err.message || "Morphing sequence interrupted. Check your connection to the Grid.");
      setStatus('ERROR');
    }
  };

  const handleEdit = async () => {
    if (!resultImage || !editPrompt) return;
    
    setStatus('EDITING');
    try {
      const result = await editMorphedImage(resultImage, editPrompt);
      setResultImage(result);
      setEditPrompt('');
      setStatus('IDLE');
    } catch (err: any) {
      setError(err.message || "Refinement failed.");
      setStatus('ERROR');
    }
  };

  const downloadResult = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `morphed-${activeChar.id}.png`;
    link.click();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
      {/* Header */}
      <header className="mb-12 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 font-medium text-sm animate-pulse">
          <Zap size={16} />
          <span>CONNECTED TO THE MORPHIN GRID</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black font-orbitron tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-red-500 to-blue-500">
          MIGHTY MORPHIN AI
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-lg">
          Become a cinematic legend. Upload your photo to join the Power Rangers or embrace your destiny as a cosmic Villain.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Controls */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-slate-800/50 backdrop-blur-md border border-slate-700 p-6 rounded-2xl shadow-xl">
            <h2 className="text-xl font-bold font-orbitron mb-6 flex items-center gap-2 uppercase tracking-tight">
              <Zap className="text-yellow-500" size={20} />
              Morphing Sequence
            </h2>

            {/* Role Selection */}
            <div className="space-y-4 mb-8">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">1. Select Allegiance</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => {
                    setRole(CharacterRole.RANGER);
                    const firstRanger = CHARACTER_OPTIONS.find(c => c.role === CharacterRole.RANGER);
                    if (firstRanger) setSelectedCharId(firstRanger.id);
                  }}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${
                    role === CharacterRole.RANGER 
                    ? 'bg-blue-600/20 border-blue-500 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.3)]' 
                    : 'bg-slate-900/50 border-slate-700 text-slate-500 hover:border-slate-500'
                  }`}
                >
                  <Shield size={24} />
                  <span className="font-bold text-xs">RANGER</span>
                </button>
                <button
                  onClick={() => {
                    setRole(CharacterRole.VILLAIN);
                    const firstVillain = CHARACTER_OPTIONS.find(c => c.role === CharacterRole.VILLAIN);
                    if (firstVillain) setSelectedCharId(firstVillain.id);
                  }}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${
                    role === CharacterRole.VILLAIN 
                    ? 'bg-red-600/20 border-red-500 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)]' 
                    : 'bg-slate-900/50 border-slate-700 text-slate-500 hover:border-slate-500'
                  }`}
                >
                  <Skull size={24} />
                  <span className="font-bold text-xs">VILLAIN</span>
                </button>
              </div>
            </div>

            {/* Character Dropdown */}
            <div className="space-y-4 mb-6">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">2. Choose Character</label>
              <select
                value={selectedCharId}
                onChange={(e) => setSelectedCharId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-slate-100 font-bold"
              >
                {filteredCharacters.map(char => (
                  <option key={char.id} value={char.id}>
                    {char.name}
                  </option>
                ))}
              </select>
              <div className="flex gap-2 p-3 bg-slate-900/50 rounded-lg border border-slate-700/50 italic">
                <Info size={14} className="shrink-0 text-slate-500" />
                <p className="text-[11px] text-slate-400 leading-tight">{activeChar.description}</p>
              </div>
            </div>

            {/* Helmet Toggle - Only for Rangers */}
            {role === CharacterRole.RANGER && (
              <div className="mb-8 p-4 bg-slate-900/50 rounded-xl border border-slate-700/50">
                <label className="flex items-center justify-between cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <User size={18} className={showFace ? 'text-yellow-400' : 'text-slate-500'} />
                    <span className={`text-sm font-bold transition-colors ${showFace ? 'text-slate-100' : 'text-slate-500'}`}>
                      Show Face (No Helmet)
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={showFace}
                      onChange={(e) => setShowFace(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-500 shadow-inner"></div>
                  </div>
                </label>
                <p className="mt-2 text-[10px] text-slate-500">Enable this to see your face in the Ranger suit. Disable for the full iconic helmet.</p>
              </div>
            )}

            {role === CharacterRole.VILLAIN && (
              <div className="mb-8 p-4 bg-red-900/10 rounded-xl border border-red-900/20 flex gap-3 items-center">
                <Sparkles size={16} className="text-red-400 shrink-0" />
                <p className="text-[10px] text-red-400/80 leading-tight">
                  <span className="font-bold">Neural Adaptation:</span> Villains automatically adapt your features into their cosmic anatomy.
                </p>
              </div>
            )}

            {/* Image Upload */}
            <div className="space-y-4 mb-8">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">3. Reference Subject</label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`relative group cursor-pointer border-2 border-dashed rounded-xl p-8 transition-all flex flex-col items-center justify-center gap-4 ${
                  sourceImage ? 'border-green-500/50 bg-green-500/5' : 'border-slate-700 hover:border-yellow-500/50 hover:bg-yellow-500/5'
                }`}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
                
                {sourceImage ? (
                  <div className="relative w-32 h-32 rounded-lg overflow-hidden border-2 border-green-500/30">
                    <img src={sourceImage} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <RefreshCw className="text-white" size={24} />
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="p-4 rounded-full bg-slate-900 border border-slate-700 group-hover:border-yellow-500/50 transition-colors">
                      <Upload className="text-slate-500 group-hover:text-yellow-500" />
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-slate-300 group-hover:text-slate-100 transition-colors">Upload Portrait</p>
                      <p className="text-[10px] text-slate-500">Ensure clear facial features for best results</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-3 text-red-400 text-sm">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            {/* Morph Button */}
            <button
              onClick={handleMorph}
              disabled={status !== 'IDLE' || !sourceImage}
              className={`w-full py-5 rounded-xl font-orbitron font-bold text-lg flex flex-col items-center justify-center gap-1 transition-all ${
                status !== 'IDLE' || !sourceImage
                ? 'bg-slate-700 text-slate-500 cursor-not-allowed opacity-50 shadow-none'
                : 'bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 text-white shadow-[0_0_20px_rgba(234,179,8,0.3)] hover:shadow-yellow-500/50 hover:scale-[1.02] active:scale-[0.98]'
              }`}
            >
              {status === 'GENERATING' ? (
                <>
                  <RefreshCw className="animate-spin mb-1" size={24} />
                  <span className="text-sm">NEURAL MAPPING...</span>
                </>
              ) : (
                <>
                  <span className="flex items-center gap-2">
                    <Zap size={22} fill="currentColor" />
                    <span>IT'S MORPHIN TIME</span>
                  </span>
                  <span className="text-[10px] opacity-70 tracking-widest">INITIATE SEQUENCE</span>
                </>
              )}
            </button>
          </section>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 p-2 rounded-2xl shadow-xl min-h-[550px] flex flex-col overflow-hidden">
            {/* Toolbar */}
            <div className="flex items-center justify-between p-4 border-b border-slate-700/50">
              <div className="flex items-center gap-3">
                <div className="flex gap-1">
                   <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                   <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse delay-75"></div>
                   <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse delay-150"></div>
                </div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] font-orbitron">Grid Signal Status: Active</span>
              </div>
              {resultImage && (
                <button 
                  onClick={downloadResult}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white transition-colors flex items-center gap-2 text-xs font-bold font-orbitron uppercase tracking-tighter"
                >
                  <Download size={16} />
                  <span>Secure Transmission</span>
                </button>
              )}
            </div>

            {/* Image Canvas Area */}
            <div className="flex-1 relative rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center">
              {!resultImage && status === 'IDLE' && (
                <div className="flex flex-col items-center justify-center text-slate-600 space-y-6 p-12 text-center">
                  <div className="relative">
                    <div className="absolute inset-0 bg-yellow-500/10 rounded-full blur-3xl animate-pulse"></div>
                    <Zap size={80} strokeWidth={1.5} className="relative text-slate-800 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black font-orbitron text-slate-500 mb-2 uppercase tracking-widest">Awaiting Neural Link</h3>
                    <p className="max-w-md mx-auto text-sm text-slate-600 font-medium">
                      Select your identity matrix and upload a portrait to bridge the dimensional gap.
                    </p>
                  </div>
                </div>
              )}

              {status === 'GENERATING' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950 z-20 p-8 text-center">
                  <div className="relative w-32 h-32 mb-8">
                    <div className="absolute inset-0 border-[6px] border-yellow-500/10 rounded-full"></div>
                    <div className="absolute inset-0 border-[6px] border-t-yellow-500 rounded-full animate-spin"></div>
                    <div className="absolute inset-4 border-[4px] border-b-red-500 rounded-full animate-spin-slow"></div>
                    <Zap className="absolute inset-0 m-auto text-yellow-500 animate-pulse" size={40} />
                  </div>
                  <h3 className="text-3xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 mb-4 tracking-tighter">MORPHIN GRID CONNECTED</h3>
                  <div className="space-y-3 text-slate-500 text-xs font-mono">
                    <div className="flex items-center gap-2 justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                      <p>Calibrating DNA markers to {activeChar.name}...</p>
                    </div>
                    <div className="flex items-center gap-2 justify-center animate-pulse">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                      <p>Forging cinematic armor plates...</p>
                    </div>
                    <div className="flex items-center gap-2 justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span>
                      <p>Stabilizing atomic structure...</p>
                    </div>
                  </div>
                </div>
              )}

              {resultImage && (
                <div className="w-full h-full animate-in fade-in zoom-in duration-700 bg-slate-900">
                  <img src={resultImage} alt="Morphed Result" className="w-full h-full object-contain shadow-2xl" />
                  
                  {status === 'EDITING' && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center z-30">
                      <div className="p-6 bg-slate-900 border-2 border-slate-700 rounded-3xl flex flex-col items-center gap-4 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
                        <RefreshCw className="animate-spin text-yellow-500" size={32} />
                        <span className="font-black text-white font-orbitron tracking-widest text-lg">RECONFIGURING GRID</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Edit Bar */}
            {resultImage && (
              <div className="p-6 bg-slate-800/80 backdrop-blur-xl border-t border-slate-700">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                    <Sparkles size={12} className="text-yellow-500" />
                    Neural Refinement Command
                  </div>
                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <input 
                        type="text"
                        value={editPrompt}
                        onChange={(e) => setEditPrompt(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleEdit()}
                        placeholder="e.g. 'Add gold trim', 'Change background to moon base', 'Add cinematic lens flare'..."
                        className="w-full bg-slate-950 border border-slate-700 px-6 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-yellow-500/50 text-sm text-slate-200 placeholder:text-slate-600 transition-all font-medium"
                      />
                    </div>
                    <button
                      onClick={handleEdit}
                      disabled={status === 'EDITING' || !editPrompt}
                      className="bg-yellow-500 hover:bg-yellow-400 disabled:opacity-30 disabled:cursor-not-allowed text-slate-950 px-8 rounded-2xl font-black text-xs font-orbitron flex items-center gap-2 transition-all shadow-lg uppercase tracking-tighter"
                    >
                      <span>Apply</span>
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-800/30 border border-slate-700/50 p-5 rounded-2xl flex items-start gap-4 hover:border-blue-500/30 transition-colors">
              <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400 shadow-inner">
                <User size={22} />
              </div>
              <div>
                <h4 className="font-black text-[10px] uppercase tracking-[0.2em] text-blue-400 mb-1">Identity Retention</h4>
                <p className="text-xs text-slate-500 leading-relaxed">Neural markers preserve your facial geometry with cinematic accuracy.</p>
              </div>
            </div>
            <div className="bg-slate-800/30 border border-slate-700/50 p-5 rounded-2xl flex items-start gap-4 hover:border-purple-500/30 transition-colors">
              <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400 shadow-inner">
                <Sparkles size={22} />
              </div>
              <div>
                <h4 className="font-black text-[10px] uppercase tracking-[0.2em] text-purple-400 mb-1">Ultra-HD Realism</h4>
                <p className="text-xs text-slate-500 leading-relaxed">High-fidelity textures and modern lighting for a 4K film appearance.</p>
              </div>
            </div>
            <div className="bg-slate-800/30 border border-slate-700/50 p-5 rounded-2xl flex items-start gap-4 hover:border-red-500/30 transition-colors">
              <div className="p-3 bg-red-500/10 rounded-xl text-red-400 shadow-inner">
                <Wand2 size={22} />
              </div>
              <div>
                <h4 className="font-black text-[10px] uppercase tracking-[0.2em] text-red-400 mb-1">Dynamic Poses</h4>
                <p className="text-xs text-slate-500 leading-relaxed">Heroic stances for Rangers and menacing environments for Villains.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="mt-20 py-12 border-t border-slate-800/50 text-center space-y-4">
        <div className="flex justify-center gap-6 text-slate-600 mb-4">
           <div className="flex flex-col items-center">
             <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Protocol</span>
             <span className="text-xs font-mono">GRID-ALPHA-90</span>
           </div>
           <div className="w-px h-8 bg-slate-800 self-center"></div>
           <div className="flex flex-col items-center">
             <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Source</span>
             <span className="text-xs font-mono">ANGEL-GROVE-HUB</span>
           </div>
        </div>
        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.3em]">
          &copy; 2025 MIGHTY MORPHIN AI • POWERED BY GEMINI NEURAL GRID
        </p>
      </footer>

      {/* Custom slow spin animation */}
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default App;

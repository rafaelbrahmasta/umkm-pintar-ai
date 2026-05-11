import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Trash2, 
  Copy, 
  Check, 
  Send, 
  FileText, 
  TrendingUp, 
  Share2, 
  MessageCircle, 
  Dna, 
  Zap,
  Loader2,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { generateAIResponse, SYSTEM_INSTRUCTIONS } from './services/gemini.ts';

// --- Types ---
type FeatureId = 'invoice' | 'finance' | 'promo' | 'chat' | 'name' | 'competitor';

interface Feature {
  id: FeatureId;
  title: string;
  description: string;
  icon: React.ElementType;
}

const FEATURES: Feature[] = [
  { id: 'invoice', title: 'Invoice Generator', description: 'Buat tagihan profesional otomatis', icon: FileText },
  { id: 'finance', title: 'Ringkasan Keuangan', description: 'Analisis laba & tips bisnis', icon: TrendingUp },
  { id: 'promo', title: 'Konten Promo', description: 'Caption IG & WhatsApp kreatif', icon: Share2 },
  { id: 'chat', title: 'Chat Bisnis', description: 'Konsultasi bisnis dengan AI', icon: MessageCircle },
  { id: 'name', title: 'Nama Bisnis', description: 'Generator nama & branding', icon: Dna },
  { id: 'competitor', title: 'Analisis Kompetitor', description: 'Strategi unggul bersaing', icon: Zap },
];

// --- Components ---

const Header = () => (
  <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white">
          <Zap size={24} />
        </div>
        <div>
          <h1 className="text-xl font-display font-bold text-slate-900 leading-none">BisnisPintar AI</h1>
          <p className="text-[10px] sm:text-xs text-slate-500 font-medium mt-0.5">Asisten Bisnis Cerdas untuk UMKM Indonesia</p>
        </div>
      </div>
      <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full border border-emerald-100">
        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-xs font-semibold whitespace-nowrap">Gemini AI Active</span>
      </div>
    </div>
  </header>
);

const Hero = () => (
  <section className="bg-white border-b border-slate-100 py-16 sm:py-24">
    <div className="max-w-4xl mx-auto px-4 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="text-4xl sm:text-6xl font-display font-bold text-slate-900 tracking-tight leading-[1.1]">
          Level Up Bisnis Anda dengan <span className="text-primary">Kekuatan AI</span>
        </h2>
        <p className="mt-6 text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto">
          Membantu UMKM Indonesia mengelola tagihan, keuangan, dan pemasaran digital secara otomatis dan profesional. Terintegrasi dengan Google Gemini.
        </p>
      </motion.div>
    </div>
  </section>
);

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={handleCopy}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
        copied ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
      }`}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? 'Tersalin!' : 'Salin'}
    </button>
  );
};

// --- Feature Modules ---

const FeatureLayout = ({ 
  children, 
  title, 
  result, 
  loading, 
  onGenerate, 
  buttonText = "Analisis dengan AI" 
}: { 
  children: React.ReactNode, 
  title: string, 
  result: string | null, 
  loading: boolean, 
  onGenerate: () => void,
  buttonText?: string
}) => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
      <h3 className="text-lg font-display font-bold mb-6 flex items-center gap-2">
        <ChevronRight size={18} className="text-primary" /> Pengaturan {title}
      </h3>
      <div className="space-y-6">
        {children}
        <button
          onClick={onGenerate}
          disabled={loading}
          className="w-full bg-primary hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-200"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <Zap size={18} />}
          {buttonText}
        </button>
      </div>
    </div>
    
    <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-xl overflow-hidden min-h-[400px] flex flex-col">
      <div className="bg-slate-800/50 px-4 py-3 flex items-center justify-between border-b border-slate-800">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">AI Result</span>
        {result && <CopyButton text={result} />}
      </div>
      <div className="p-6 flex-1 overflow-y-auto chat-scroll text-slate-200">
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center gap-4 py-20">
            <Loader2 size={32} className="text-primary animate-spin" />
            <p className="text-slate-400 text-sm animate-pulse">Sedang memproses permintaan Anda...</p>
          </div>
        ) : result ? (
          <div className="markdown-body prose prose-invert max-w-none">
            <Markdown>{result}</Markdown>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center gap-4 text-center py-20">
            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-slate-600">
              <Zap size={32} />
            </div>
            <p className="text-slate-500 max-w-xs mx-auto">
              Belum ada analisis. Masukkan detail di sebelah kiri dan klik tombol untuk mulai.
            </p>
          </div>
        )}
      </div>
    </div>
  </div>
);

// --- Individual Modules ---

const InvoiceModule = () => {
  const [seller, setSeller] = useState('');
  const [buyer, setBuyer] = useState('');
  const [items, setItems] = useState([{ name: '', qty: 1, price: 0 }]);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const addItem = () => setItems([...items, { name: '', qty: 1, price: 0 }]);
  const removeItem = (index: number) => setItems(items.filter((_, i) => i !== index));
  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const handleGenerate = async () => {
    if (!seller || !buyer) return alert('Lengkapi data penjual dan pembeli');
    setLoading(true);
    const prompt = `Data Penjual: ${seller}. Data Pembeli: ${buyer}. Barang: ${items.map(i => `${i.name} (${i.qty} x ${i.price})`).join(', ')}`;
    try {
      const res = await generateAIResponse(prompt, SYSTEM_INSTRUCTIONS.INVOICE);
      setResult(res);
    } catch (e) {} finally { setLoading(false); }
  };

  return (
    <FeatureLayout title="Invoice" result={result} loading={loading} onGenerate={handleGenerate} buttonText="Buat Invoice Profesional">
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">Nama Toko / Penjual</label>
          <input 
            value={seller} onChange={e => setSeller(e.target.value)}
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            placeholder="Contoh: Warung Berkah"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">Nama Pembeli</label>
          <input 
            value={buyer} onChange={e => setBuyer(e.target.value)}
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            placeholder="Contoh: Ibu Siti"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-3 uppercase">Daftar Barang/Jasa</label>
          <div className="space-y-3">
            {items.map((item, index) => (
              <div key={index} className="flex gap-2 items-end">
                <div className="flex-1">
                  <input 
                    value={item.name} onChange={e => updateItem(index, 'name', e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                    placeholder="Nama barang"
                  />
                </div>
                <div className="w-16">
                  <input 
                    type="number" value={item.qty} onChange={e => updateItem(index, 'qty', parseInt(e.target.value))}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <div className="w-24">
                  <input 
                    type="number" value={item.price} onChange={e => updateItem(index, 'price', parseInt(e.target.value))}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <button onClick={() => removeItem(index)} className="p-2 text-rose-500 bg-rose-50 rounded-lg hover:bg-rose-100"><Trash2 size={16} /></button>
              </div>
            ))}
            <button onClick={addItem} className="flex items-center gap-1.5 text-xs font-bold text-primary hover:text-emerald-700 transition-colors py-1">
              <Plus size={16} /> Tambah Barang
            </button>
          </div>
        </div>
      </div>
    </FeatureLayout>
  );
};

const FinanceModule = () => {
  const [data, setData] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!data) return;
    setLoading(true);
    try {
      const res = await generateAIResponse(data, SYSTEM_INSTRUCTIONS.FINANCE);
      setResult(res);
    } catch (e) {} finally { setLoading(false); }
  };

  return (
    <FeatureLayout title="Keuangan" result={result} loading={loading} onGenerate={handleGenerate} buttonText="Analisis Laba Rugi">
      <div>
        <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase">Input Transaksi (Kas Masuk & Keluar)</label>
        <textarea 
          value={data} onChange={e => setData(e.target.value)}
          rows={10}
          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm resize-none"
          placeholder="Contoh:&#10;Senin: Jual nasi goreng 10 porsi (Rp 150.000)&#10;Senin: Beli telur 2kg (Rp 60.000)&#10;Selasa: Jual kerupuk 5 bungkus (Rp 25.000)"
        />
      </div>
    </FeatureLayout>
  );
};

const PromoModule = () => {
  const [desc, setDesc] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!desc) return;
    setLoading(true);
    try {
      const res = await generateAIResponse(desc, SYSTEM_INSTRUCTIONS.PROMO);
      setResult(res);
    } catch (e) {} finally { setLoading(false); }
  };

  return (
    <FeatureLayout title="Konten Promo" result={result} loading={loading} onGenerate={handleGenerate} buttonText="Buat Caption Kreatif">
      <div>
        <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase">Deskripsi Produk/Jasa</label>
        <textarea 
          value={desc} onChange={e => setDesc(e.target.value)}
          rows={8}
          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm resize-none"
          placeholder="Jelaskan apa yang ingin Anda promosikan. Contoh: Sambal bawang rumahan tanpa pengawet, pedas mantap, tahan 1 bulan."
        />
      </div>
    </FeatureLayout>
  );
};

const NameModule = () => {
  const [desc, setDesc] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!desc) return;
    setLoading(true);
    try {
      const res = await generateAIResponse(desc, SYSTEM_INSTRUCTIONS.NAME);
      setResult(res);
    } catch (e) {} finally { setLoading(false); }
  };

  return (
    <FeatureLayout title="Branding" result={result} loading={loading} onGenerate={handleGenerate} buttonText="Cari Ide Nama">
      <div>
        <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase">Deskripsi Bisnis</label>
        <textarea 
          value={desc} onChange={e => setDesc(e.target.value)}
          rows={8}
          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm resize-none"
          placeholder="Ceritakan tentang bisnis Anda. Contoh: Kedai kopi konsep lesehan outdoor, menargetkan anak skena."
        />
      </div>
    </FeatureLayout>
  );
};

const CompetitorModule = () => {
  const [myInfo, setMyInfo] = useState('');
  const [compInfo, setCompInfo] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!myInfo) return alert('Lengkapi info bisnis Anda');
    setLoading(true);
    const prompt = `Bisnis Saya: ${myInfo}. Kompetitor (Opsional): ${compInfo}`;
    try {
      const res = await generateAIResponse(prompt, SYSTEM_INSTRUCTIONS.COMPETITOR);
      setResult(res);
    } catch (e) {} finally { setLoading(false); }
  };

  return (
    <FeatureLayout title="Strategi" result={result} loading={loading} onGenerate={handleGenerate} buttonText="Analisis Strategi">
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase">Bisnis Saya (Detail Produk & Harga)</label>
          <textarea 
            value={myInfo} onChange={e => setMyInfo(e.target.value)}
            rows={5}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm resize-none"
            placeholder="Jelaskan bisnis Anda saat ini..."
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase">Informasi Kompetitor (Opsional)</label>
          <textarea 
            value={compInfo} onChange={e => setCompInfo(e.target.value)}
            rows={5}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm resize-none"
            placeholder="Jika tahu, jelaskan apa yang dilakukan kompetitor Anda..."
          />
        </div>
      </div>
    </FeatureLayout>
  );
};

const ChatModule = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const suggestions = [
    "Bagaimana cara daftar NIB?",
    "Tips jualan laris di TikTok?",
    "Cara hitung modal awal?",
    "Bisnis apa yang tren di 2026?"
  ];

  const handleSend = async (text: string) => {
    if (!text.trim() || loading) return;
    const newMessages = [...messages, { role: 'user' as const, text }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await generateAIResponse(text, SYSTEM_INSTRUCTIONS.CHAT);
      setMessages([...newMessages, { role: 'ai', text: res }]);
    } catch (e) {
      setMessages([...newMessages, { role: 'ai', text: 'Maaf, ada kendala koneksi. Silakan coba lagi.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden flex flex-col h-[600px]">
        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 chat-scroll bg-slate-50/50">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <div className="w-16 h-16 bg-emerald-100 text-primary rounded-full flex items-center justify-center mb-4">
                <MessageCircle size={32} />
              </div>
              <h4 className="text-xl font-display font-bold text-slate-800 mb-2">Halo Business Owner!</h4>
              <p className="text-slate-500 mb-8 max-w-sm">Tanyakan apa saja seputar bisnis UMKM Anda kepada asisten pintar kami.</p>
              <div className="grid grid-cols-2 gap-2 w-full max-w-md">
                {suggestions.map((s, i) => (
                  <button 
                    key={i} 
                    onClick={() => handleSend(s)}
                    className="p-3 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:border-primary hover:text-primary transition-all text-left shadow-sm"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${
                m.role === 'user' 
                  ? 'bg-primary text-white rounded-tr-none' 
                  : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
              }`}>
                <div className="markdown-body prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-headings:text-inherit">
                  <Markdown>{m.text}</Markdown>
                </div>
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none px-4 py-3 flex gap-2 items-center">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="p-4 bg-white border-t border-slate-100 flex gap-2">
          <input 
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend(input)}
            placeholder="Ketik pertanyaan bisnis Anda di sini..."
            className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
          />
          <button 
            onClick={() => handleSend(input)}
            disabled={!input.trim() || loading}
            className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center hover:bg-emerald-700 disabled:opacity-50 transition-all shadow-lg shadow-emerald-200"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeFeature, setActiveFeature] = useState<FeatureId>('invoice');

  const renderModule = () => {
    switch (activeFeature) {
      case 'invoice': return <InvoiceModule />;
      case 'finance': return <FinanceModule />;
      case 'promo': return <PromoModule />;
      case 'chat': return <ChatModule />;
      case 'name': return <NameModule />;
      case 'competitor': return <CompetitorModule />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-primary/20">
      <Header />
      
      <main className="flex-1 flex flex-col">
        <Hero />
        
        <section className="max-w-7xl mx-auto px-4 sm:px-6 w-full py-12">
          {/* Navigation Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-16">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              const isActive = activeFeature === feature.id;
              
              return (
                <button
                  key={feature.id}
                  onClick={() => setActiveFeature(feature.id)}
                  className={`relative p-6 rounded-2xl border-2 text-left transition-all group ${
                    isActive 
                      ? 'border-primary ring-4 ring-primary/10 shadow-lg shadow-emerald-50' 
                      : 'border-white bg-white hover:border-slate-200 hover:shadow-md'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${
                    isActive ? 'bg-primary text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-emerald-50 group-hover:text-primary'
                  }`}>
                    <Icon size={24} />
                  </div>
                  <h4 className={`font-display font-bold text-base mb-1 ${isActive ? 'text-primary' : 'text-slate-900'}`}>{feature.title}</h4>
                  <p className="text-xs text-slate-500 font-medium line-clamp-1">{feature.description}</p>
                  
                  {isActive && (
                    <motion.div 
                      layoutId="active-pill"
                      className="absolute top-4 right-4 w-2 h-2 rounded-full bg-primary"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Module Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFeature}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderModule()}
            </motion.div>
          </AnimatePresence>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm font-medium text-slate-500">
            © 2026 BisnisPintar AI • Dibuat dengan Google Gemini
          </p>
          <div className="mt-4 flex items-center justify-center gap-4 grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all">
             <div className="h-6 w-px bg-slate-300 mx-2" />
             <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Powered by Gemini AI</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

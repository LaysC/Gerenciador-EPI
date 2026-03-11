import { useState, Suspense, use, useEffect, useMemo } from "react";

const API_URL = "/api/epi";

const MOCK_DATA_POOL = [
  { nome: "LUVA DE RASPA CANO LONGO", tamanho: "G", quantidade: 12, unidade: "Par", ca: "38291", validade: "12/05/2028" },
  { nome: "CAPACETE DE SEGURANÇA M-2", tamanho: "Único", quantidade: 20, unidade: "Unidade", ca: "29792", validade: "30/11/2029" },
  { nome: "MÁSCARA PFF3 FILTRANTE", tamanho: "M", quantidade: 50, unidade: "Unidade", ca: "43251", validade: "15/01/2027" },
  { nome: "BOTINA DE COURO C/ BIQUEIRA", tamanho: "42", quantidade: 10, unidade: "Par", ca: "12564", validade: "01/01/2024" },
  { nome: "ÓCULOS DE PROTEÇÃO VIRTUA", tamanho: "P", quantidade: 15, unidade: "Unidade", ca: "15618", validade: "17/12/2029" }
];

const getSituacao = (dataString) => {
  if (!dataString || dataString === "N/A") return "N/A";
  try {
    const [dia, mes, ano] = dataString.split("/").map(Number);
    const dataVal = new Date(ano, mes - 1, dia);
    return dataVal >= new Date().setHours(0,0,0,0) ? "Válido" : "Expirado";
  } catch { return "Erro"; }
};

function ListContent({ promise, onDelete, onEdit, isDark }) {
  const items = use(promise);
  if (!items) return null;

  return (
    <div className="grid gap-8">
      {items.map((item) => {
        const situacao = getSituacao(item.validade);
        const isExpirado = situacao === "Expirado";
        return (
          <div key={item.id} className={`p-8 rounded-[3rem] border transition-all duration-500 relative group ${isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-white shadow-[0_20px_50px_rgba(0,0,0,0.04)] hover:shadow-blue-900/10'}`}>
            <div className={`absolute top-0 right-0 px-8 py-2.5 rounded-bl-[2rem] rounded-tr-[3rem] text-[10px] font-black uppercase tracking-[0.2em] z-10 ${isExpirado ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'}`}>
              {situacao}
            </div>
            
            <div className="mb-8 pr-20">
              <div className="relative group/tooltip inline-block z-40">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 mb-2 block italic cursor-help border-b-2 border-blue-100 border-dotted hover:border-blue-500 transition-colors">
                  C.A. Nº {item.ca}
                </span>
                <div className="absolute left-0 bottom-full mb-3 hidden group-hover/tooltip:block w-64 p-4 bg-slate-900 text-white text-[10px] font-medium rounded-2xl shadow-2xl z-[100] leading-relaxed animate-in fade-in zoom-in-95 origin-bottom-left">
                  <span className="text-blue-400 font-black block mb-1 uppercase tracking-widest text-[8px]">Certificado de Aprovação</span>
                  Garante que o EPI foi testado e aprovado seguindo as normas de segurança.
                  <div className="absolute top-full left-6 border-[8px] border-transparent border-t-slate-900"></div>
                </div>
              </div>
              <h3 className={`font-black text-2xl tracking-tight uppercase ${isDark ? 'text-zinc-100' : 'text-slate-900'}`}>{item.nome}</h3>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-zinc-50 dark:border-zinc-800 pt-6">
              {[
                { label: 'Tamanho', val: item.tamanho },
                { label: 'Estoque', val: `${item.quantidade} ${item.unidade}` },
                { label: 'Validade', val: item.validade, error: isExpirado },
                { label: 'Unidade', val: item.unidade }
              ].map((col, i) => (
                <div key={i} className="flex flex-col">
                  <span className="text-[9px] text-zinc-400 font-black uppercase tracking-widest mb-1.5">{col.label}</span>
                  <span className={`text-sm font-bold ${col.error ? 'text-red-500' : isDark ? 'text-zinc-200' : 'text-slate-700'}`}>{col.val || '-'}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-4 border-t border-zinc-50 dark:border-zinc-800 pt-6 mt-6 justify-end">
              <button onClick={() => onEdit(item)} className="px-6 py-2.5 text-[10px] font-black bg-blue-50 text-blue-700 dark:bg-zinc-800 dark:text-blue-400 rounded-xl hover:bg-blue-600 hover:text-white transition-all tracking-widest uppercase text-center">Editar</button>
              <button onClick={() => onDelete(item.id)} className="px-6 py-2.5 text-[10px] font-black bg-red-50 text-red-600 dark:bg-zinc-800 dark:text-red-400 rounded-xl hover:bg-red-600 hover:text-white transition-all tracking-widest uppercase text-center">Excluir</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function UserList({ cacheKey, onDelete, onEdit, isDark }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const fetchPromise = useMemo(() => mounted ? fetch(API_URL).then(res => res.json()) : null, [cacheKey, mounted]);
  if (!mounted || !fetchPromise) return <div className="text-center py-20 font-black text-slate-300 animate-pulse uppercase tracking-[0.5em] text-xs">Sincronizando...</div>;
  return <Suspense fallback={<div className="text-center py-20 font-black text-blue-500 animate-pulse text-xs tracking-widest uppercase">Estabelecendo Conexão...</div>}><ListContent promise={fetchPromise} onDelete={onDelete} onEdit={onEdit} isDark={isDark} /></Suspense>;
}

export default function Home() {
  const [dark, setDark] = useState(false);
  const initialForm = { id: null, nome: "", tamanho: "", quantidade: 0, unidade: "Par", ca: "", validade: "" };
  const [form, setForm] = useState(initialForm);
  const [refreshId, setRefreshId] = useState(0);

  const generateMock = () => {
    const randomIndex = Math.floor(Math.random() * MOCK_DATA_POOL.length);
    const randomItem = MOCK_DATA_POOL[randomIndex];
    setForm({ ...randomItem, id: null });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isEdit = !!form.id;
    await fetch(isEdit ? `${API_URL}?id=${form.id}` : API_URL, {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm(initialForm);
    setRefreshId(c => c + 1);
  };

  return (
    <div className={`${dark ? 'bg-zinc-950 text-zinc-400' : 'bg-[#F9FAFC] text-slate-600'} min-h-screen transition-colors duration-500 font-sans p-6 md:p-12`}>
      <div className="max-w-7xl mx-auto">
        <header className="flex justify-between items-center mb-16 p-6 bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-zinc-100 dark:border-zinc-800 shadow-2xl shadow-blue-900/5">
          <div className="flex items-center gap-4">
              <h1 className={`text-2xl font-black tracking-tighter ${dark ? 'text-white' : 'text-slate-900'}`}>CONTROLE DE ESTOQUE <span className="text-blue-600 underline decoration-blue-500 decoration-4 underline-offset-8">EPI'S</span></h1>
          </div>
          <button onClick={() => setDark(!dark)} className={`px-8 py-3 rounded-2xl border text-[10px] font-black tracking-[0.2em] transition-all ${dark ? 'bg-zinc-800 border-zinc-700 text-yellow-400' : 'bg-slate-900 border-slate-900 text-white shadow-xl hover:bg-black uppercase text-center'}`}>
            {dark ? '☀️ MODO CLARO' : '🌙 MODO ESCURO'}
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <div className={`p-10 rounded-[3.5rem] border ${dark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-white shadow-[0_30px_60px_rgba(0,0,0,0.05)]'}`}>
              <button onClick={generateMock} className="w-full mb-10 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-3xl font-black text-[10px] uppercase tracking-[0.3em] hover:scale-[1.02] active:scale-95 transition-all shadow-2xl shadow-blue-500/40">✨ Gerar Exemplo</button>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="text-[10px] font-black text-zinc-400 ml-1 uppercase mb-2 block tracking-widest">Descrição do Equipamento</label>
                  <input className={`w-full p-5 rounded-2xl border outline-none text-sm font-bold transition-all ${dark ? 'bg-zinc-800 border-zinc-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-100 focus:border-blue-400'}`} value={form.nome} onChange={e => setForm({...form, nome: e.target.value})} required />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-zinc-400 ml-1 uppercase mb-2 block tracking-widest">Tamanho</label>
                    <input className={`w-full p-5 rounded-2xl border outline-none text-sm font-bold text-center transition-all ${dark ? 'bg-zinc-800 border-zinc-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-100 focus:border-blue-400'}`} value={form.tamanho} onChange={e => setForm({...form, tamanho: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-zinc-400 ml-1 uppercase mb-2 block tracking-widest">Nº C.A.</label>
                    <input className={`w-full p-5 rounded-2xl border outline-none text-sm font-bold text-center transition-all ${dark ? 'bg-zinc-800 border-zinc-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-100 focus:border-blue-400'}`} value={form.ca} onChange={e => setForm({...form, ca: e.target.value})} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-zinc-400 ml-1 uppercase mb-2 block tracking-widest">Quantidade</label>
                    <input type="number" className={`w-full p-5 rounded-2xl border outline-none text-sm font-bold text-center transition-all ${dark ? 'bg-zinc-800 border-zinc-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-100 focus:border-blue-400'}`} value={form.quantidade} onChange={e => setForm({...form, quantidade: e.target.value})} required />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-zinc-400 ml-1 uppercase mb-2 block tracking-widest">Unidade</label>
                    <select className={`w-full p-5 rounded-2xl border outline-none text-sm font-bold transition-all appearance-none text-center ${dark ? 'bg-zinc-800 border-zinc-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-100 focus:border-blue-400'}`} value={form.unidade} onChange={e => setForm({...form, unidade: e.target.value})}>
                      <option>Par</option><option>Caixa</option><option>Unidade</option><option>Pacote</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-zinc-400 ml-1 uppercase mb-2 block tracking-widest">Validade</label>
                  <input className={`w-full p-5 rounded-2xl border outline-none text-sm font-black text-center text-blue-600 transition-all ${dark ? 'bg-blue-900/20 border-blue-800' : 'bg-blue-50 border-blue-100 focus:border-blue-400'}`} placeholder="DD/MM/AAAA" value={form.validade} onChange={e => setForm({...form, validade: e.target.value})} required />
                </div>
                
                <button className="w-full bg-slate-950 dark:bg-blue-600 text-white font-black py-6 rounded-3xl text-[10px] uppercase tracking-[0.3em] shadow-2xl hover:opacity-90 transition-all">
                  {form.id ? '💾 Salvar Alterações' : '➕ Confirmar Cadastro'}
                </button>
                {form.id && <button type="button" onClick={() => setForm(initialForm)} className="w-full text-[10px] font-black uppercase text-zinc-400 text-center tracking-tight">Descartar Edição</button>}
              </form>
            </div>
          </div>

          <div className="lg:col-span-8">
            <UserList cacheKey={refreshId} onDelete={(id) => { if(confirm("Remover?")) fetch(`${API_URL}?id=${id}`, {method:"DELETE"}).then(()=>setRefreshId(c=>c+1)) }} onEdit={setForm} isDark={dark} />
          </div>
        </div>
      </div>
    </div>
  );
}

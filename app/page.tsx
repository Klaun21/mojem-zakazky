'use client';
import './globals.css';
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function Home() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeView, setActiveView] = useState('dashboard');
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Stav pro modal nové zakázky
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newJob, setNewJob] = useState({
    id: '',
    client: '',
    phone: '',
    title: '',
    location: '',
    status: 'Poptávka',
    owner: 'Luky',
    price: '',
    cost: '',
    description: ''
  });

  // Načtení zakázek ze Supabase
  const fetchJobs = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Chyba při načítání:', error);
      } else if (data) {
        setJobs(data);
      }
    } catch (err) {
      console.error('Nečekaná chyba:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Uložení nové zakázky do Supabase
  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();

    const generatedId = newJob.id || `2026-${Math.floor(100 + Math.random() * 900)}`;

    const jobToSave = {
      ...newJob,
      id: generatedId,
      price: Number(newJob.price) || 0,
      cost: Number(newJob.cost) || 0
    };

    const { error } = await supabase.from('jobs').insert([jobToSave]);

    if (error) {
      alert('Chyba při ukládání: ' + error.message);
    } else {
      setIsModalOpen(false);
      setNewJob({
        id: '',
        client: '',
        phone: '',
        title: '',
        location: '',
        status: 'Poptávka',
        owner: 'Luky',
        price: '',
        cost: '',
        description: ''
      });
      fetchJobs();
    }
  };

  const formatMoney = (n: number) =>
    new Intl.NumberFormat('cs-CZ', { style: 'currency', currency: 'CZK', maximumFractionDigits: 0 }).format(n || 0);

  const activeCount = jobs.filter((j) => ['Schváleno', 'Realizace'].includes(j.status)).length;
  const offerCount = jobs.filter((j) => ['Poptávka', 'Nabídka'].includes(j.status)).length;
  const revenueTotal = jobs.reduce((sum, j) => sum + Number(j.price || 0), 0);
  const profitTotal = jobs.reduce((sum, j) => sum + (Number(j.price || 0) - Number(j.cost || 0)), 0);

  const filteredJobs = jobs.filter((j) => {
    const matchesStatus = !statusFilter || j.status === statusFilter;
    const matchesSearch = [j.id, j.client, j.title, j.location].join(' ').toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside className="sidebar">
        <div className="brand">
          <span>HL</span>
          <div>
            <strong>Zakázky</strong>
            <small>firemní přehled</small>
          </div>
        </div>
        <nav>
          <button className={`nav ${activeView === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveView('dashboard')}>
            ⌂ <span>Přehled</span>
          </button>
          <button className={`nav ${activeView === 'jobs' ? 'active' : ''}`} onClick={() => setActiveView('jobs')}>
            ▣ <span>Zakázky</span>
          </button>
        </nav>
        <div className="account">
          <div className="avatar">LP</div>
          <div>
            <strong>Luky</strong>
            <small>Správce</small>
          </div>
        </div>
      </aside>

      <main style={{ flex: 1 }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>{activeView === 'dashboard' ? 'Přehled' : 'Zakázky'}</h1>
            <p>{activeView === 'dashboard' ? 'Co se právě děje ve firmě' : 'Všechny zakázky na jednom místě'}</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            style={{
              padding: '10px 18px',
              backgroundColor: '#0066ff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            + Nová zakázka
          </button>
        </header>

        {activeView === 'dashboard' && (
          <section className="view active">
            <div className="stats">
              <article>
                <span>Aktivní zakázky</span>
                <strong>{activeCount}</strong>
                <small>právě probíhají</small>
              </article>
              <article>
                <span>Čeká na nabídku</span>
                <strong>{offerCount}</strong>
                <small>je potřeba vyřešit</small>
              </article>
              <article>
                <span>Tržby zakázek</span>
                <strong>{formatMoney(revenueTotal)}</strong>
                <small>celková cena</small>
              </article>
              <article className="profit">
                <span>Odhadovaný zisk</span>
                <strong>{formatMoney(profitTotal)}</strong>
                <small>po odečtení nákladů</small>
              </article>
            </div>

            <div className="grid">
              <section className="panel wide">
                <div className="panel-head">
                  <div>
                    <h2>Aktuální zakázky</h2>
                    <p>Nejdůležitější práce na jednom místě</p>
                  </div>
                  <button className="link" onClick={() => setActiveView('jobs')}>
                    Zobrazit vše →
                  </button>
                </div>
                <div>
                  {loading ? (
                    <p style={{ padding: '20px' }}>Načítám...</p>
                  ) : jobs.length === 0 ? (
                    <p style={{ padding: '20px' }}>Zatím žádné zakázky. Přidejte první!</p>
                  ) : (
                    jobs.slice(0, 4).map((j) => (
                      <article key={j.id} className="job-card" onClick={() => setSelectedJob(j)}>
                        <div>
                          <h3>{j.title}</h3>
                          <p>
                            {j.id} · {j.client} · {j.location}
                          </p>
                          <span className={`badge ${j.status}`}>{j.status}</span>
                        </div>
                        <div className="amount">
                          {formatMoney(j.price)}
                          <p>{j.owner}</p>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </section>
            </div>
          </section>
        )}

        {activeView === 'jobs' && (
          <section className="view active">
            <div className="toolbar">
              <div className="search">
                ⌕ <input placeholder="Hledat..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="">Všechny stavy</option>
                <option>Poptávka</option>
                <option>Nabídka</option>
                <option>Schváleno</option>
                <option>Realizace</option>
                <option>Dokončeno</option>
              </select>
            </div>

            <div className="panel">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID / zákazník</th>
                      <th>Zakázka</th>
                      <th>Stav</th>
                      <th>Cena</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', padding: '20px' }}>
                          Načítám data...
                        </td>
                      </tr>
                    ) : (
                      filteredJobs.map((j) => (
                        <tr key={j.id} className="row-open" onClick={() => setSelectedJob(j)}>
                          <td className="client-cell">
                            <strong>{j.client}</strong>
                            <small>{j.id}</small>
                          </td>
                          <td>
                            {j.title}
                            <br />
                            <small style={{ color: '#71808d' }}>{j.location}</small>
                          </td>
                          <td>
                            <span className={`badge ${j.status}`}>{j.status}</span>
                          </td>
                          <td>
                            <strong>{formatMoney(j.price)}</strong>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>

      {isModalOpen && (
        <div
          className="overlay open"
          style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
          onClick={(e: any) => e.target.className?.includes('overlay') && setIsModalOpen(false)}
        >
          <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', width: '450px', maxWidth: '90%' }}>
            <h2>Přidat novou zakázku</h2>
            <form onSubmit={handleCreateJob} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
              <input
                placeholder="Název zakázky"
                required
                value={newJob.title}
                onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
              />
              <input
                placeholder="Jméno zákazníka"
                required
                value={newJob.client}
                onChange={(e) => setNewJob({ ...newJob, client: e.target.value })}
              />
              <input
                placeholder="Telefon"
                value={newJob.phone}
                onChange={(e) => setNewJob({ ...newJob, phone: e.target.value })}
              />
              <input
                placeholder="Místo"
                value={newJob.location}
                onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
              />
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="number"
                  placeholder="Cena (Kč)"
                  style={{ flex: 1 }}
                  value={newJob.price}
                  onChange={(e) => setNewJob({ ...newJob, price: e.target.value })}
                />
                <input
                  type="number"
                  placeholder="Náklady (Kč)"
                  style={{ flex: 1 }}
                  value={newJob.cost}
                  onChange={(e) => setNewJob({ ...newJob, cost: e.target.value })}
                />
              </div>
              <select value={newJob.status} onChange={(e) => setNewJob({ ...newJob, status: e.target.value })}>
                <option>Poptávka</option>
                <option>Nabídka</option>
                <option>Schváleno</option>
                <option>Realizace</option>
                <option>Dokončeno</option>
              </select>
              <textarea
                placeholder="Popis práce..."
                rows={3}
                value={newJob.description}
                onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
              />
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '8px 16px' }}>
                  Zrušit
                </button>
                <button type="submit" style={{ padding: '8px 16px', background: '#0066ff', color: 'white', border: 'none', borderRadius: '6px' }}>
                  Uložit zakázku
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedJob && (
        <div className="overlay open" onClick={(e: any) => e.target.className?.includes('overlay') && setSelectedJob(null)}>
          <div className="drawer">
            <div className="drawer-head">
              <button className="back" onClick={() => setSelectedJob(null)}>
                ←
              </button>
              <div>
                <small>{selectedJob.id}</small>
                <h2>{selectedJob.title}</h2>
              </div>
            </div>
            <div className="detail-meta">
              <span>👤 {selectedJob.client}</span>
              <span>☎ {selectedJob.phone}</span>
              <span>⌖ {selectedJob.location}</span>
              <span>◉ Odpovídá: {selectedJob.owner}</span>
            </div>
            <div className="detail-grid">
              <article className="detail-box">
                <h3>Popis práce</h3>
                <p>{selectedJob.description || 'Bez popisu'}</p>
              </article>
              <article className="detail-box">
                <h3>Finance</h3>
                <div className="money-row">
                  <span>Cena</span>
                  <strong>{formatMoney(selectedJob.price)}</strong>
                </div>
                <div className="money-row">
                  <span>Náklady</span>
                  <strong>− {formatMoney(selectedJob.cost)}</strong>
                </div>
                <div className="money-row profit-line">
                  <span>Zisk</span>
                  <strong>{formatMoney((selectedJob.price || 0) - (selectedJob.cost || 0))}</strong>
                </div>
              </article>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
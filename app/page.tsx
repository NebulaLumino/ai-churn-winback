'use client';
import { useState } from 'react';

export default function ChurnWinbackPage() {
  const [customerData, setCustomerData] = useState('');
  const [history, setHistory] = useState<{ q: string; a: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generate = async () => {
    if (!customerData.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerData }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setHistory(prev => [{ q: customerData, a: data.result }, ...prev]);
      setCustomerData('');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-indigo-400 mb-2">📉 AI Churn Risk & Win-Back Planner</h1>
          <p className="text-gray-400">Assess subscription churn risk and generate personalized win-back campaigns.</p>
        </div>

        <div className="rounded-xl border border-indigo-500/30 p-6 mb-6 bg-indigo-500/10">
          <label className="block text-sm text-gray-300 mb-2 font-medium">
            Customer Account Profile (paste one or more accounts for batch analysis)
          </label>
          <textarea
            className="w-full bg-gray-900/60 border border-gray-700 rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors"
            rows={10}
            placeholder={"Account: TechStart Inc.\nPlan: Enterprise ($999/mo)\nCSM: Sarah K.\nTenure: 18 months\nMRR at risk: ~$11,988\nChurn signals:\n- Login frequency dropped 60% in last 30 days\n- Key champion (CTO) left company 3 weeks ago\n- Last support ticket was escalated and unresolved for 5 days\n- NPS response: 4/10 with comment 'feels like we got dropped'\n- Competitor mentioned in last call: 'Looking at what [Competitor] offers'\n\nAccount: Freelance Pro\nPlan: Pro ($49/mo)\nTenure: 6 months\nChurn signals:\n- Downgraded from Pro to Basic last week\n- 0 logins in 14 days\n- No response to last 2 email campaigns"}
            value={customerData}
            onChange={e => setCustomerData(e.target.value)}
            disabled={loading}
          />
          <button
            onClick={generate}
            disabled={loading || !customerData.trim()}
            className="mt-4 px-6 py-3 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors disabled:opacity-50"
          >
            {loading ? '⏳ Analyzing Risk...' : '📉 Assess Risk & Generate Win-Back Plan'}
          </button>
          {error && <p className="mt-3 text-red-400 text-sm">{error}</p>}
        </div>

        {history.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-300">Analysis History</h2>
            {history.map((item, i) => (
              <div key={i} className="rounded-xl border border-gray-700 bg-gray-900/50 p-5">
                <pre className="text-gray-300 text-sm mb-4 whitespace-pre-wrap font-mono">{item.q}</pre>
                <div className="text-gray-100 text-sm whitespace-pre-wrap">{item.a}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

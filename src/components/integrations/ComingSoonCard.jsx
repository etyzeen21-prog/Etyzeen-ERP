import React, { useState } from 'react';
import { Bell } from 'lucide-react';

const ComingSoonCard = ({ platforms = [], theme }) => {
  const [notified, setNotified] = useState({});
  return (
    <div className="rounded-xl shadow-lg p-5" style={{ backgroundColor: theme.secondary, border: `1px solid ${theme.special}` }}>
      <h3 className="text-lg font-bold mb-4" style={{ color: theme.text }}>Segera Hadir</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {platforms.map((p) => (
          <div
            key={p.id}
            className="rounded-lg p-4 flex flex-col items-center gap-3 text-center"
            style={{ backgroundColor: theme.background, border: `1px dashed ${theme.special}` }}
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: theme.secondary }}>
              <img src={`/logos/${p.logo}`} alt={`Logo ${p.name}`} className="w-8 h-8 opacity-70" />
            </div>
            <div className="font-semibold text-sm" style={{ color: theme.text }}>{p.name}</div>
            <button
              onClick={() => setNotified((s) => ({ ...s, [p.id]: true }))}
              disabled={notified[p.id]}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border disabled:opacity-60"
              style={{ borderColor: theme.special, color: theme.accent }}
            >
              <Bell size={13} />
              {notified[p.id] ? 'Anda akan diberi tahu' : 'Beri tahu saya'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ComingSoonCard;
import React, { useState, useEffect, useRef } from 'react';
import { X, Wind, Shield, ThumbsUp, ThumbsDown, AlertTriangle, Sparkles, Navigation } from 'lucide-react';
import './AIBot.css';

function parseGreeting(text) {
  return text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

export default function AIBot({ advisory, onClose }) {
  const [visible, setVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('travel'); // start on travel tab if advisory exists
  const [typedGreeting, setTypedGreeting] = useState('');
  const [doneTyping, setDoneTyping] = useState(false);
  const typingRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  // Reset tab when advisory changes
  useEffect(() => {
    if (advisory?.travelAdvisory) {
      setActiveTab('travel');
    } else {
      setActiveTab('dos');
    }
  }, [advisory]);

  // Typewriter effect for greeting
  useEffect(() => {
    if (!advisory) return;
    setTypedGreeting('');
    setDoneTyping(false);
    const plainText = advisory.greeting.replace(/\*\*(.+?)\*\*/g, '$1');
    let i = 0;
    typingRef.current = setInterval(() => {
      i++;
      setTypedGreeting(plainText.slice(0, i));
      if (i >= plainText.length) {
        clearInterval(typingRef.current);
        setDoneTyping(true);
      }
    }, 16);
    return () => clearInterval(typingRef.current);
  }, [advisory]);

  if (!advisory) return null;

  const { severity, headline, dos, donts, sensitiveGroups, travelAdvisory, city, admin2, aqi, pm2_5, pm10 } = advisory;

  const locationLabel = admin2 && admin2 !== city ? `${city}, ${admin2}` : city;

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 350);
  };

  return (
    <div className={`aibot-overlay ${visible ? 'visible' : ''}`}>
      <div className="aibot-panel">

        {/* ── Header ── */}
        <div className="aibot-header" style={{ borderBottomColor: severity.color + '44' }}>
          <div className="aibot-header-left">
            <div className="aibot-avatar" style={{ background: `linear-gradient(135deg, ${severity.color}99, ${severity.color}33)`, borderColor: severity.color + '66' }}>
              <Sparkles size={20} style={{ color: severity.color }} />
            </div>
            <div>
              <div className="aibot-title">AirSense AI Assistant</div>
              <div className="aibot-subtitle">Health Advisory · {locationLabel}</div>
            </div>
          </div>
          <button className="aibot-close" onClick={handleClose} title="Close">
            <X size={18} />
          </button>
        </div>

        {/* ── AQI Badge ── */}
        <div className="aibot-aqi-badge" style={{ background: severity.color + '18', borderColor: severity.color + '55' }}>
          <span className="aibot-emoji">{severity.emoji}</span>
          <div className="aibot-aqi-info">
            <span className="aibot-aqi-value" style={{ color: severity.color }}>{aqi ?? '—'}</span>
            <span className="aibot-aqi-label" style={{ color: severity.color }}>{severity.label}</span>
          </div>
          {pm2_5 != null && (
            <div className="aibot-pollutants">
              <span className="aibot-pill">PM2.5 <b>{pm2_5.toFixed(1)}</b></span>
              {pm10 != null && <span className="aibot-pill">PM10 <b>{pm10.toFixed(1)}</b></span>}
            </div>
          )}
        </div>

        {/* ── Typewriter Greeting ── */}
        <div className="aibot-greeting">
          <div className="aibot-greeting-bubble">
            <span dangerouslySetInnerHTML={{ __html: parseGreeting(typedGreeting) }} />
            {!doneTyping && <span className="aibot-cursor">|</span>}
          </div>
        </div>

        {/* ── Headline ── */}
        {doneTyping && (
          <div className="aibot-headline" style={{ color: severity.color }}>
            {headline}
          </div>
        )}

        {/* ── Tab Bar ── */}
        {doneTyping && (
          <>
            <div className="aibot-tabs">
              {travelAdvisory && (
                <button
                  className={`aibot-tab ${activeTab === 'travel' ? 'active' : ''}`}
                  style={activeTab === 'travel' ? { borderBottomColor: travelAdvisory.color, color: travelAdvisory.color } : {}}
                  onClick={() => setActiveTab('travel')}
                >
                  <Navigation size={13} /> <span>Travel</span>
                </button>
              )}
              <button
                className={`aibot-tab ${activeTab === 'dos' ? 'active' : ''}`}
                style={activeTab === 'dos' ? { borderBottomColor: '#22c55e', color: '#22c55e' } : {}}
                onClick={() => setActiveTab('dos')}
              >
                <ThumbsUp size={13} /> <span>Do's ({dos.length})</span>
              </button>
              <button
                className={`aibot-tab ${activeTab === 'donts' ? 'active' : ''}`}
                style={activeTab === 'donts' ? { borderBottomColor: '#ef4444', color: '#ef4444' } : {}}
                onClick={() => setActiveTab('donts')}
              >
                <ThumbsDown size={13} /> <span>Don'ts ({donts.length})</span>
              </button>
              {sensitiveGroups.length > 0 && (
                <button
                  className={`aibot-tab ${activeTab === 'groups' ? 'active' : ''}`}
                  style={activeTab === 'groups' ? { borderBottomColor: '#f97316', color: '#f97316' } : {}}
                  onClick={() => setActiveTab('groups')}
                >
                  <Shield size={13} /> <span>At Risk</span>
                </button>
              )}
            </div>

            {/* ── Content ── */}
            <div className="aibot-tips-list">

              {/* Travel Advisory Tab */}
              {activeTab === 'travel' && travelAdvisory && (
                <div className="travel-advisory-card" style={{ borderColor: travelAdvisory.color + '55', background: travelAdvisory.color + '12' }}>
                  <div className="travel-advisory-icon">{travelAdvisory.icon}</div>
                  <div className="travel-advisory-body">
                    <div className="travel-advisory-title" style={{ color: travelAdvisory.color }}>
                      Avoid Travelling to {locationLabel}
                    </div>
                    <div className="travel-advisory-hours" style={{ background: travelAdvisory.color + '22', color: travelAdvisory.color }}>
                      ⏱ For at least <strong>{travelAdvisory.avoidHours} hour{travelAdvisory.avoidHours > 1 ? 's' : ''}</strong>
                    </div>
                    <p className="travel-advisory-msg">{travelAdvisory.message}</p>
                  </div>
                </div>
              )}

              {/* Do's */}
              {activeTab === 'dos' && dos.map((tip, i) => (
                <div key={i} className="aibot-tip do" style={{ animationDelay: `${i * 55}ms` }}>
                  <span className="tip-icon">{tip.icon}</span>
                  <span className="tip-text">{tip.text}</span>
                </div>
              ))}

              {/* Don'ts */}
              {activeTab === 'donts' && donts.map((tip, i) => (
                <div key={i} className="aibot-tip dont" style={{ animationDelay: `${i * 55}ms` }}>
                  <span className="tip-icon">{tip.icon}</span>
                  <span className="tip-text">{tip.text}</span>
                </div>
              ))}

              {/* At Risk groups */}
              {activeTab === 'groups' && (
                <div className="aibot-groups">
                  <div className="aibot-groups-label">
                    <AlertTriangle size={14} style={{ color: '#f97316' }} />
                    <span>People at higher risk in these conditions:</span>
                  </div>
                  {sensitiveGroups.map((g, i) => (
                    <div key={i} className="aibot-group-pill" style={{ animationDelay: `${i * 55}ms` }}>
                      ⚠️ {g}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* ── Footer ── */}
        <div className="aibot-footer">
          <Wind size={11} />
          <span>Powered by AirSense AI · Data from Open-Meteo</span>
        </div>
      </div>
    </div>
  );
}

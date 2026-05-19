import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  Activity, Bell, Map, Wind, MapPin, AlertTriangle,
  ShieldAlert, LogOut, RefreshCw, Search, X, Loader2, Sparkles, Navigation
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AQIMap from '../../components/Map/AQIMap';
import AIBot from '../../components/AIBot/AIBot';
import { getColorForAQI } from '../../core/sim/Grid';
import { searchCitySuggestions, fetchRealAQI, getAQILabel } from '../../core/api/aqiService';
import { generateAdvisory, getSeverityMeta } from '../../core/ai/healthAdvisor';
import { saveSearchHistory } from '../../core/api/historyService';
import { useAuth } from '../../context/AuthContext';
import './Dashboard.css';

// Debounce hook
function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // ── Active location state ─────────────────────────────────────
  const [activeLocation, setActiveLocation] = useState({
    lat: user?.lat || 20.5937,
    lng: user?.lng || 78.9629,
    city: user?.city || 'India',
    admin2: user?.admin2 || '',
    country: user?.country || 'India',
  });
  const [liveAQI, setLiveAQI] = useState(user?.aqi || null);

  // ── AI Bot state ──────────────────────────────────────────────
  const [botOpen, setBotOpen] = useState(false);
  const [advisory, setAdvisory] = useState(null);

  // ── Search & Autocomplete state ───────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);
  const debouncedQuery = useDebounce(searchQuery, 320);

  // ── Timeline & selection ──────────────────────────────────────
  const [timeOffset, setTimeOffset] = useState(0);
  const [selectedCell, setSelectedCell] = useState(null);
  const [aqiRefreshing, setAqiRefreshing] = useState(false);

  // ── Fetch autocomplete suggestions when query changes ─────────
  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }
    setSuggestionsLoading(true);
    searchCitySuggestions(debouncedQuery)
      .then((results) => {
        setSuggestions(results);
        setShowDropdown(results.length > 0);
      })
      .catch(() => setSuggestions([]))
      .finally(() => setSuggestionsLoading(false));
  }, [debouncedQuery]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ── Select a suggestion from dropdown ────────────────────────
  const handleSelectSuggestion = async (suggestion) => {
    setShowDropdown(false);
    setSearchQuery('');
    setSuggestions([]);
    setSearchError('');
    setSearchLoading(true);
    try {
      const aqi = await fetchRealAQI(suggestion.lat, suggestion.lng);
      const newLocation = {
        lat: suggestion.lat,
        lng: suggestion.lng,
        city: suggestion.name,
        admin2: suggestion.admin2,
        country: suggestion.country,
      };
      setActiveLocation(newLocation);
      setLiveAQI(aqi);
      setSelectedCell(null);

      const adv = generateAdvisory({
        city: suggestion.name,
        admin2: suggestion.admin2,
        aqi: aqi.us_aqi,
        pm2_5: aqi.pm2_5,
        pm10: aqi.pm10,
      });
      setAdvisory(adv);
      setBotOpen(true);

      // Save search to Supabase
      if (user?.id) {
        saveSearchHistory({
          userId: user.id,
          city: suggestion.name,
          admin2: suggestion.admin2,
          country: suggestion.country,
          lat: suggestion.lat,
          lng: suggestion.lng,
          us_aqi: aqi.us_aqi,
          pm2_5: aqi.pm2_5,
          pm10: aqi.pm10
        });
      }
    } catch (err) {
      setSearchError(err.message || 'Failed to fetch AQI data.');
    } finally {
      setSearchLoading(false);
    }
  };

  // ── Handle form submit (Enter key fallback) ───────────────────
  const handleSearch = async (e) => {
    e?.preventDefault();
    if (suggestions.length > 0) {
      // Pick the first suggestion
      handleSelectSuggestion(suggestions[0]);
    } else if (searchQuery.trim()) {
      setSearchError('No matching city found. Please select from the suggestions.');
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchError('');
    setSuggestions([]);
    setShowDropdown(false);
    searchInputRef.current?.focus();
  };

  // ── Refresh AQI ───────────────────────────────────────────────
  const refreshAQI = async () => {
    setAqiRefreshing(true);
    try {
      const fresh = await fetchRealAQI(activeLocation.lat, activeLocation.lng);
      setLiveAQI(fresh);
    } catch (_) {}
    finally { setAqiRefreshing(false); }
  };

  // ── Forecast simulation ───────────────────────────────────────
  const cityAverage = useMemo(() => {
    let base = liveAQI?.us_aqi ?? 84;
    base += Math.sin(timeOffset * 0.2) * 20;
    if (timeOffset > 12) base += 30;
    return Math.round(base);
  }, [timeOffset, liveAQI]);

  const avgColor = getColorForAQI(cityAverage);
  const avgLabel = getAQILabel(cityAverage);
  const realAQIValue = liveAQI?.us_aqi ?? null;
  const realColor = realAQIValue !== null ? getColorForAQI(realAQIValue) : '#888';

  const handleLogout = () => { logout(); navigate('/login'); };

  const locationLabel = [
    activeLocation.city,
    activeLocation.admin2 && activeLocation.admin2 !== activeLocation.city ? activeLocation.admin2 : null,
    activeLocation.country,
  ].filter(Boolean).join(', ');

  const triggerMeta = advisory ? advisory.severity : getSeverityMeta(realAQIValue);

  return (
    <div className="dashboard-container">

      {/* ── AI Bot Panel ── */}
      {botOpen && advisory && (
        <AIBot advisory={advisory} onClose={() => setBotOpen(false)} />
      )}

      {/* ── Floating trigger button ── */}
      {!botOpen && advisory && (
        <button className="aibot-trigger-btn" onClick={() => setBotOpen(true)} title="Open Health Advisory">
          <div className="aibot-trigger-icon" style={{ background: triggerMeta.color + '22', border: `1px solid ${triggerMeta.color}55` }}>
            <span style={{ fontSize: '1.2rem' }}>{triggerMeta.emoji}</span>
          </div>
          <div className="aibot-trigger-texts">
            <span className="aibot-trigger-main">Health Advisory</span>
            <span className="aibot-trigger-sub">{activeLocation.city}</span>
          </div>
          <div className="aibot-trigger-dot" style={{ background: triggerMeta.color }} />
        </button>
      )}

      {/* ── Sidebar ── */}
      <div className="sidebar glass-panel">

        <div className="app-header">
          <div className="logo-row">
            <Wind size={28} className="logo-icon" />
            <h1>AirSense AI</h1>
          </div>
          <p>Hyperlocal Pollution Intelligence</p>
        </div>

        {/* ── Autocomplete Search Bar ── */}
        <div className="location-search-wrapper" ref={dropdownRef}>
          <form className="location-search-form" onSubmit={handleSearch}>
            <div className={`location-search-box ${searchLoading ? 'loading' : ''} ${searchError ? 'has-error' : ''}`}>
              <Search size={15} className="search-icon" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setSearchError(''); setShowDropdown(true); }}
                onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
                placeholder="Search city, district, area…"
                className="search-input"
                disabled={searchLoading}
                autoComplete="off"
              />
              {suggestionsLoading || searchLoading ? (
                <Loader2 size={15} className="search-spinner" />
              ) : searchQuery ? (
                <button type="button" className="search-clear-btn" onClick={clearSearch} title="Clear">
                  <X size={13} />
                </button>
              ) : null}
              <button
                type="submit"
                className="search-go-btn"
                disabled={searchLoading || !searchQuery.trim()}
              >
                Go
              </button>
            </div>
            {searchError && <p className="search-error-msg">{searchError}</p>}
          </form>

          {/* ── Dropdown Suggestions ── */}
          {showDropdown && suggestions.length > 0 && (
            <div className="search-dropdown">
              <div className="search-dropdown-header">
                <Search size={11} />
                <span>Matching locations ({suggestions.length})</span>
              </div>
              {suggestions.map((s, i) => (
                <button
                  key={`${s.lat}-${s.lng}-${i}`}
                  className="search-suggestion-item"
                  onClick={() => handleSelectSuggestion(s)}
                  type="button"
                >
                  <MapPin size={13} className="suggestion-pin" />
                  <div className="suggestion-texts">
                    <span className="suggestion-name">{s.name}</span>
                    <span className="suggestion-detail">
                      {[s.admin2, s.admin1, s.country].filter(Boolean).join(' · ')}
                    </span>
                  </div>
                  <Navigation size={11} className="suggestion-arrow" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Active location badge */}
        <div className="user-info-card">
          <div className="user-location">
            <MapPin size={14} className="user-pin" />
            <span className="user-city">{locationLabel}</span>
          </div>
          <div className="user-email">{user?.email}</div>
        </div>

        {/* Live AQI */}
        <div className="current-stats">
          <div className="stats-header">
            <h3>Live AQI</h3>
            <button className={`refresh-btn ${aqiRefreshing ? 'spinning' : ''}`} onClick={refreshAQI} disabled={aqiRefreshing} title="Refresh">
              <RefreshCw size={13} />
            </button>
          </div>
          {realAQIValue !== null ? (
            <div className="aqi-display">
              <span className="aqi-value" style={{ color: realColor }}>{realAQIValue}</span>
              <span className="aqi-label" style={{ color: realColor }}>{getAQILabel(realAQIValue)}</span>
            </div>
          ) : (
            <p className="text-muted" style={{ fontSize: '0.8rem' }}>No AQI data available.</p>
          )}
          {liveAQI?.pm2_5 != null && (
            <div className="pollutant-row">
              <span className="pollutant-tag">PM2.5 <strong>{liveAQI.pm2_5.toFixed(1)}</strong> µg/m³</span>
              {liveAQI?.pm10 != null && <span className="pollutant-tag">PM10 <strong>{liveAQI.pm10.toFixed(1)}</strong> µg/m³</span>}
            </div>
          )}
          {advisory && (
            <button className="open-advisory-btn" onClick={() => setBotOpen(true)} style={{ borderColor: triggerMeta.color + '55', color: triggerMeta.color }}>
              <Sparkles size={13} />
              <span>View Health Advisory</span>
            </button>
          )}
        </div>

        {/* Simulation Forecast */}
        <div className="current-stats">
          <h3>Simulation Forecast</h3>
          <div className="aqi-display">
            <span className="aqi-value" style={{ color: avgColor }}>{cityAverage}</span>
            <span className="aqi-label" style={{ color: avgColor }}>{avgLabel}</span>
          </div>
        </div>

        {/* Selected cell */}
        {selectedCell && (
          <div className="cell-details glass-panel-inner">
            <div className="details-header">
              <MapPin size={16} />
              <h4>Selected Area</h4>
            </div>
            <div className="aqi-display small">
              <span className="aqi-value" style={{ color: getColorForAQI(selectedCell.currentAqi) }}>{selectedCell.currentAqi}</span>
              <span className="text-muted">AQI</span>
            </div>
            <div className="tags">
              {selectedCell.isHighway && <span className="tag warning">Highway</span>}
              {selectedCell.isIndustrial && <span className="tag danger">Industrial</span>}
              {selectedCell.isPark && <span className="tag success">Park Zone</span>}
            </div>
          </div>
        )}

        {/* Alerts */}
        <div className="alerts-section">
          <h3><Bell size={16} /> Active Alerts</h3>
          {cityAverage > 100 && (
            <div className="alert-card warning">
              <strong><AlertTriangle size={14} /> Health Advisory</strong>
              <p>High pollution in {activeLocation.city}. See Health Advisory for instructions.</p>
            </div>
          )}
          {timeOffset > 0 && timeOffset <= 6 && (
            <div className="alert-card info">
              <strong><Map size={14} /> Route Suggestion</strong>
              <p>Taking the waterfront route reduces PM2.5 exposure by 30% for the next 2 hours.</p>
            </div>
          )}
          {timeOffset > 6 && cityAverage > 120 && (
            <div className="alert-card danger">
              <strong><ShieldAlert size={14} /> Planner Alert</strong>
              <p>Pollution spike predicted in industrial zones. Consider traffic rerouting.</p>
            </div>
          )}
          {cityAverage <= 100 && timeOffset === 0 && (
            <div className="alert-card success">
              <strong><Activity size={14} /> Clear Skies</strong>
              <p>Air quality is acceptable across most districts of {activeLocation.city}.</p>
            </div>
          )}
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>

      {/* ── Map ── */}
      <div className="map-container">
        <AQIMap timeOffset={timeOffset} onCellClick={setSelectedCell} centerLat={activeLocation.lat} centerLng={activeLocation.lng} />
      </div>

      {/* ── Timeline ── */}
      <div className="timeline-container glass-panel">
        <div className="timeline-labels">
          <span>Now</span><span>+6 hrs</span><span>+12 hrs</span><span>+18 hrs</span><span>+24 hrs</span>
        </div>
        <input type="range" min="0" max="24" value={timeOffset} onChange={(e) => setTimeOffset(parseInt(e.target.value))} className="timeline-slider" />
        <div className="time-display">
          Predicting: {timeOffset === 0 ? 'Current' : `+${timeOffset} Hours`}
        </div>
      </div>
    </div>
  );
}

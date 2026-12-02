import React, { useCallback, useEffect, useState } from 'react';
import { api, clearSession, getStoredSession } from './api';
import { getTodayLocalDate } from './constants';
import AuthForm from './components/AuthForm';
import ReadingForm from './components/ReadingForm';
import ReportsSection from './components/ReportsSection';

export default function App() {
  const [session, setSession] = useState(() => getStoredSession());
  const [selectedDate, setSelectedDate] = useState(() => getTodayLocalDate());
  const [reports, setReports] = useState(null);
  const [allReadings, setAllReadings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState('');
  const [editingReading, setEditingReading] = useState(null);

  const handleLogout = useCallback(() => {
    clearSession();
    setSession(null);
    setReports(null);
    setAllReadings([]);
    setEditingReading(null);
    setPageError('');
  }, []);

  const loadDashboardData = useCallback(
    async (date) => {
      if (!session?.token) return;
      setLoading(true);
      setPageError('');
      try {
        const [reportsData, readingsData] = await Promise.all([
          api.getReports(date),
          api.getReadings(),
        ]);
        setReports(reportsData);
        setAllReadings(readingsData.readings);
      } catch (err) {
        if (err.status === 401) {
          handleLogout();
        } else {
          setPageError(err.message);
        }
      } finally {
        setLoading(false);
      }
    },
    [session?.token, handleLogout]
  );

  useEffect(() => {
    if (session?.token) {
      loadDashboardData(selectedDate);
    }
  }, [session?.token, selectedDate, loadDashboardData]);

  async function handleSaveReading({ id, date, slot, value }) {
    if (id) {
      await api.updateReading(id, { date, slot, value });
      setEditingReading(null);
    } else {
      await api.createReading({ date, slot, value });
    }

    if (date !== selectedDate) {
      setSelectedDate(date);
    } else {
      await loadDashboardData(selectedDate);
    }
  }

  async function handleDeleteReading(reading) {
    setPageError('');
    try {
      await api.deleteReading(reading.id);
      if (editingReading?.id === reading.id) {
        setEditingReading(null);
      }
      await loadDashboardData(selectedDate);
    } catch (err) {
      if (err.status === 401) {
        handleLogout();
      } else {
        setPageError(err.message);
      }
    }
  }

  if (!session) {
    return <AuthForm onLoginSuccess={(data) => setSession(data)} />;
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-row">
            <span className="brand-badge">Sweety</span>
            <span className="brand-subtitle">Blood Glucose Tracker</span>
          </div>
          <div className="user-row">
            <span className="user-name">Hi, {session.user.name}</span>
            <button type="button" className="btn btn-secondary btn-small" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="date-toolbar card">
          <div>
            <h1 className="page-title">Your Glucose Overview</h1>
            <p className="muted small">
              Select a date to view daily, month-to-date, and previous month reports.
            </p>
          </div>
          <div className="date-picker-group">
            <label htmlFor="report-date">Report date</label>
            <div className="date-controls">
              <input
                id="report-date"
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) {
                    setSelectedDate(e.target.value);
                  }
                }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-small"
                onClick={() => setSelectedDate(getTodayLocalDate())}
              >
                Today
              </button>
            </div>
          </div>
        </div>

        {pageError && (
          <div className="alert alert-error" role="alert">
            {pageError}
          </div>
        )}

        <div className="dashboard-grid">
          <div className="sidebar-col">
            <ReadingForm
              selectedDate={selectedDate}
              editingReading={editingReading}
              onCancelEdit={() => setEditingReading(null)}
              onSave={handleSaveReading}
            />
          </div>

          <div className="reports-col">
            <ReportsSection
              reports={reports}
              loading={loading}
              editingId={editingReading?.id}
              onEdit={(reading) => setEditingReading(reading)}
              onDelete={handleDeleteReading}
            />
          </div>
        </div>

        <section className="card history-card">
          <div className="card-header row-between">
            <div>
              <h2>All recorded readings</h2>
              <p className="muted small">
                {allReadings.length === 0
                  ? 'No readings saved yet.'
                  : `${allReadings.length} total reading${allReadings.length === 1 ? '' : 's'} saved`}
              </p>
            </div>
          </div>

          {allReadings.length === 0 ? (
            <div className="empty-state">
              <p>Your reading history is empty. Add your first glucose reading above.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time slot</th>
                    <th>Value</th>
                    <th className="actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allReadings.map((reading) => (
                    <tr key={reading.id}>
                      <td>
                        <button
                          type="button"
                          className="link-btn"
                          onClick={() => setSelectedDate(reading.date)}
                          title="View report for this date"
                        >
                          {reading.date}
                        </button>
                      </td>
                      <td>{reading.slotLabel}</td>
                      <td>
                        <strong>{reading.value} mg/dl</strong>
                      </td>
                      <td className="actions-col">
                        <div className="reading-actions">
                          <button
                            type="button"
                            className="btn btn-small btn-secondary"
                            onClick={() => setEditingReading(reading)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-small btn-danger"
                            onClick={() => handleDeleteReading(reading)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

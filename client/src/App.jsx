import React, { useCallback, useEffect, useState } from 'react';
import {
  clearSession,
  getStoredSession,
  readingService,
} from './services/readingService';
import { getTodayLocalDate } from './constants';
import { loadCareSettings, saveCareSettings } from './utils/guidance';
import Landing from './pages/Landing';
import AuthForm from './components/AuthForm';
import ReadingForm from './components/ReadingForm';
import DashboardLayout from './layouts/DashboardLayout';
import Home from './pages/Home';
import AddReading from './pages/AddReading';
import Reports from './pages/Reports';
import History from './pages/History';
import Profile from './pages/Profile';

export default function App() {
  const [session, setSession] = useState(() => getStoredSession());
  const [authView, setAuthView] = useState(null);
  const [activePage, setActivePage] = useState('home');
  const [todayDate] = useState(() => getTodayLocalDate());
  const [selectedReportDate, setSelectedReportDate] = useState(() => getTodayLocalDate());

  const [careSettings, setCareSettings] = useState(() =>
    loadCareSettings(getStoredSession()?.user?.id)
  );
  const [todayReports, setTodayReports] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [allReadings, setAllReadings] = useState([]);
  const [activeGuidanceReading, setActiveGuidanceReading] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState('');

  const [quickAddSlot, setQuickAddSlot] = useState('morning');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReading, setEditingReading] = useState(null);

  useEffect(() => {
    setCareSettings(loadCareSettings(session?.user?.id));
  }, [session?.user?.id]);

  const handleLogout = useCallback(() => {
    clearSession();
    setSession(null);
    setAuthView(null);
    setTodayReports(null);
    setReportData(null);
    setAllReadings([]);
    setActiveGuidanceReading(null);
    setEditingReading(null);
    setModalOpen(false);
    setPageError('');
    setActivePage('home');
    // Drop any landing section hash (#features / #benefits) left over from before
    // login, so the public page reopens with Home highlighted rather than the last
    // section the visitor happened to look at.
    if (typeof window !== 'undefined' && window.location.hash) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
  }, []);

  const loadData = useCallback(
    async (reportDate) => {
      if (!session?.token) return;
      setLoading(true);
      setPageError('');
      try {
        const requests = [
          readingService.getReports(todayDate),
          readingService.getReadings(),
        ];
        if (reportDate !== todayDate) {
          requests.push(readingService.getReports(reportDate));
        }

        const [todayRes, readingsRes, customReportRes] = await Promise.all(requests);
        setTodayReports(todayRes);
        setAllReadings(readingsRes.readings);
        setReportData(reportDate === todayDate ? todayRes : customReportRes);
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
    [session?.token, todayDate, handleLogout]
  );

  useEffect(() => {
    if (session?.token) {
      loadData(selectedReportDate);
    }
  }, [session?.token, selectedReportDate, loadData]);

  async function handleSaveReading({ id, date, slot, value }) {
    let savedReading;
    if (id) {
      const res = await readingService.updateReading(id, { date, slot, value });
      savedReading = res.reading;
    } else {
      const res = await readingService.createReading({ date, slot, value });
      savedReading = res.reading;
    }

    setActiveGuidanceReading(savedReading);
    setEditingReading(null);
    setModalOpen(false);
    setSelectedReportDate(date);
    await loadData(date);

    if (activePage === 'add') {
      setActivePage('home');
    }
  }

  async function handleDeleteReading(reading) {
    setPageError('');
    try {
      await readingService.deleteReading(reading.id);
      if (editingReading?.id === reading.id) {
        setEditingReading(null);
        setModalOpen(false);
      }
      if (activeGuidanceReading?.id === reading.id) {
        setActiveGuidanceReading(null);
      }
      await loadData(selectedReportDate);
    } catch (err) {
      if (err.status === 401) {
        handleLogout();
      } else {
        setPageError(err.message);
      }
    }
  }

  async function handleSeedDemo() {
    setPageError('');
    try {
      await readingService.seedDemo();
      await loadData(selectedReportDate);
    } catch (err) {
      setPageError(err.message);
    }
  }

  function handleUpdateCareSettings(nextSettings) {
    setCareSettings(nextSettings);
    saveCareSettings(session?.user?.id, nextSettings);
  }

  function openQuickAdd(slotKey = 'morning') {
    setEditingReading(null);
    setQuickAddSlot(slotKey);
    setModalOpen(true);
  }

  function openEditReading(reading) {
    setEditingReading(reading);
    setModalOpen(true);
  }

  function handleNavigate(page) {
    if (page === 'add') {
      setEditingReading(null);
      setQuickAddSlot('morning');
    }
    setActivePage(page);
  }

  if (!session) {
    if (authView) {
      return (
        <AuthForm
          initialMode={authView}
          onBack={() => setAuthView(null)}
          onLoginSuccess={(data) => {
            setAuthView(null);
            setSession(data);
          }}
        />
      );
    }
    return <Landing onOpenAuth={(mode) => setAuthView(mode)} />;
  }

  return (
    <DashboardLayout
      activePage={activePage}
      onNavigate={handleNavigate}
      user={session.user}
      onLogout={handleLogout}
    >
      {pageError && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          {pageError}
        </div>
      )}

      {activePage === 'home' && (
        <Home
          user={session.user}
          todayDate={todayDate}
          todayReports={todayReports}
          allReadings={allReadings}
          careSettings={careSettings}
          activeGuidanceReading={activeGuidanceReading}
          onOpenQuickAdd={openQuickAdd}
          onEditReading={openEditReading}
          onDeleteReading={handleDeleteReading}
          onSeedDemo={handleSeedDemo}
          onNavigate={handleNavigate}
        />
      )}

      {activePage === 'add' && (
        <AddReading
          user={session.user}
          initialSlot={quickAddSlot}
          editingReading={editingReading}
          onSave={handleSaveReading}
          onCancelEdit={() => {
            setEditingReading(null);
            setActivePage('home');
          }}
          onNavigate={handleNavigate}
        />
      )}

      {activePage === 'reports' && (
        <Reports
          user={session.user}
          selectedDate={selectedReportDate}
          onChangeDate={setSelectedReportDate}
          reports={reportData}
          readings={allReadings}
          loading={loading}
          careSettings={careSettings}
          onEditReading={openEditReading}
          onDeleteReading={handleDeleteReading}
          onNavigate={handleNavigate}
        />
      )}

      {activePage === 'history' && (
        <History
          user={session.user}
          readings={allReadings}
          careSettings={careSettings}
          onEditReading={openEditReading}
          onDeleteReading={handleDeleteReading}
          onSelectReportDate={(date) => {
            setSelectedReportDate(date);
            setActivePage('reports');
          }}
          onNavigate={handleNavigate}
        />
      )}

      {activePage === 'profile' && (
        <Profile
          user={session.user}
          totalReadings={allReadings.length}
          careSettings={careSettings}
          onUpdateCareSettings={handleUpdateCareSettings}
          onLogout={handleLogout}
        />
      )}

      {modalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setModalOpen(false);
              setEditingReading(null);
            }
          }}
        >
          <div className="card modal-card">
            <ReadingForm
              initialDate={editingReading?.date || todayDate}
              initialSlot={editingReading?.slot || quickAddSlot}
              editingReading={editingReading}
              onSave={handleSaveReading}
              onCancel={() => {
                setModalOpen(false);
                setEditingReading(null);
              }}
            />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

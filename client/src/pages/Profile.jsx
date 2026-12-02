import React, { useEffect, useState } from 'react';
import Header from '../components/Header';

export default function Profile({
  user,
  totalReadings,
  careSettings,
  onUpdateCareSettings,
  onLogout,
}) {
  const initial = (user?.name || 'U').trim().charAt(0).toUpperCase();
  const [form, setForm] = useState(careSettings);
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    setForm(careSettings);
  }, [careSettings]);

  function handleSave(e) {
    e.preventDefault();
    onUpdateCareSettings({
      ...form,
      beforeMealMin: Number(form.beforeMealMin) || 80,
      beforeMealMax: Number(form.beforeMealMax) || 130,
      afterMealMax: Number(form.afterMealMax) || 180,
      weeklyGoalDays: Math.min(7, Math.max(1, Number(form.weeklyGoalDays) || 5)),
    });
    setSavedNotice('Personal care preferences saved.');
  }

  return (
    <div className="stack-lg">
      <Header
        eyebrow="ACCOUNT & CARE PLAN"
        title="Profile & Goals"
        subtitle="Manage your Sweety account, personal target ranges, and gentle reminders."
        user={user}
      />

      <div className="home-lower-grid">
        <section className="card">
          <div className="stack">
            <div className="sidebar-user" style={{ padding: 0 }}>
              <span className="avatar" style={{ width: 54, height: 54, fontSize: '1.25rem' }}>
                {initial}
              </span>
              <div>
                <h2 style={{ marginBottom: '0.15rem' }}>{user?.name}</h2>
                <p className="muted" style={{ margin: 0 }}>
                  {user?.email}
                </p>
              </div>
            </div>

            <div className="mini-stat">
              <span>Total readings recorded</span>
              <strong>{totalReadings}</strong>
            </div>

            <div>
              <button type="button" className="btn btn-secondary" onClick={onLogout}>
                Log out of Sweety
              </button>
            </div>
          </div>
        </section>

        <section className="card">
          <h2 style={{ marginBottom: '0.25rem' }}>Personal targets &amp; routine</h2>
          <p className="muted small">
            Customize targets advised by your healthcare provider. Leave enabled to see
            educational target guidance on your readings.
          </p>

          {savedNotice && (
            <div className="alert alert-success" role="status">
              {savedNotice}
            </div>
          )}

          <form onSubmit={handleSave} className="stack">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={form.useTargets}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, useTargets: e.target.checked }));
                  setSavedNotice('');
                }}
              />
              <span>Show target range guidance (general adult defaults: 80–130 / &lt;180 mg/dL)</span>
            </label>

            {form.useTargets && (
              <div className="targets-form-grid">
                <div className="field">
                  <label htmlFor="before-min">Before meal min (mg/dL)</label>
                  <input
                    id="before-min"
                    type="number"
                    min="70"
                    max="150"
                    value={form.beforeMealMin}
                    onChange={(e) => setForm((p) => ({ ...p, beforeMealMin: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label htmlFor="before-max">Before meal max (mg/dL)</label>
                  <input
                    id="before-max"
                    type="number"
                    min="90"
                    max="250"
                    value={form.beforeMealMax}
                    onChange={(e) => setForm((p) => ({ ...p, beforeMealMax: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label htmlFor="after-max">After meal max (mg/dL)</label>
                  <input
                    id="after-max"
                    type="number"
                    min="110"
                    max="300"
                    value={form.afterMealMax}
                    onChange={(e) => setForm((p) => ({ ...p, afterMealMax: e.target.value }))}
                  />
                </div>
              </div>
            )}

            <div className="field">
              <label htmlFor="weekly-goal">Weekly consistency goal (days per week)</label>
              <select
                id="weekly-goal"
                value={form.weeklyGoalDays}
                onChange={(e) => setForm((p) => ({ ...p, weeklyGoalDays: Number(e.target.value) }))}
              >
                {[3, 4, 5, 6, 7].map((d) => (
                  <option key={d} value={d}>
                    {d} days per week
                  </option>
                ))}
              </select>
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={form.remindersEnabled}
                onChange={(e) => {
                  setForm((p) => ({ ...p, remindersEnabled: e.target.checked }));
                  setSavedNotice('');
                }}
              />
              <span>Show gentle next-check reminder banner on dashboard</span>
            </label>

            <div>
              <button type="submit" className="btn btn-primary">
                Save preferences
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

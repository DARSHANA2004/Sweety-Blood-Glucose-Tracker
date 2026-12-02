import React from 'react';
import Header from '../components/Header';
import ReadingForm from '../components/ReadingForm';
import { getTodayLocalDate } from '../constants';

export default function AddReading({
  user,
  initialSlot,
  editingReading,
  onSave,
  onCancelEdit,
  onNavigate,
}) {
  return (
    <div className="stack-lg">
      <Header
        eyebrow="GLUCOSE LOG"
        title={editingReading ? 'Edit Reading' : 'Add Reading'}
        subtitle="Record up to 4 readings per day across your meal and fasting slots."
        user={user}
        onOpenProfile={() => onNavigate('profile')}
      />

      <div className="card" style={{ maxWidth: 600 }}>
        <ReadingForm
          initialDate={editingReading?.date || getTodayLocalDate()}
          initialSlot={editingReading?.slot || initialSlot || 'morning'}
          editingReading={editingReading}
          onSave={onSave}
          onCancel={onCancelEdit}
        />
      </div>
    </div>
  );
}

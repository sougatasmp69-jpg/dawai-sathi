import React, { createContext, useContext, useState, useEffect } from 'react';
import { checkMedicineInteractions } from '../utils/interactionChecker';
import { playSuccessChime } from '../utils/audioAlert';
import { useAccessibility } from './AccessibilityContext';

const MedicinesContext = createContext();

const DEFAULT_MEDICINES = [
  {
    id: 'med-1',
    name: 'Metformin 500mg',
    genericName: 'Metformin Hydrochloride',
    dosage: '1 tablet',
    timing: 'morning', // morning, afternoon, evening, night
    foodTiming: 'withFood', // beforeFood, afterFood, withFood
    notes: 'For blood sugar control',
    taken: false,
    takenAt: null
  },
  {
    id: 'med-2',
    name: 'Pantoprazole 40mg',
    genericName: 'Pantoprazole Sodium',
    dosage: '1 tablet',
    timing: 'morning',
    foodTiming: 'beforeFood',
    notes: 'Empty stomach for acidity',
    taken: false,
    takenAt: null
  },
  {
    id: 'med-3',
    name: 'Amlodipine 5mg',
    genericName: 'Amlodipine Besylate',
    dosage: '1 tablet',
    timing: 'night',
    foodTiming: 'afterFood',
    notes: 'For blood pressure',
    taken: false,
    takenAt: null
  }
];

export function MedicinesProvider({ children }) {
  const { soundEnabled } = useAccessibility();

  const [medicines, setMedicines] = useState(() => {
    const saved = localStorage.getItem('dawaisathi_medicines');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_MEDICINES;
      }
    }
    return DEFAULT_MEDICINES;
  });

  const [interactionAlerts, setInteractionAlerts] = useState([]);

  // Save to localStorage whenever medicines change
  useEffect(() => {
    localStorage.setItem('dawaisathi_medicines', JSON.stringify(medicines));
    // Recalculate interactions
    const alerts = checkMedicineInteractions(medicines);
    setInteractionAlerts(alerts);
  }, [medicines]);

  // Request browser notification permission once
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  const addMedicine = (newMed) => {
    const medWithId = {
      ...newMed,
      id: `med-${Date.now()}`,
      taken: false,
      takenAt: null
    };
    setMedicines(prev => [...prev, medWithId]);
  };

  const removeMedicine = (id) => {
    setMedicines(prev => prev.filter(m => m.id !== id));
  };

  const toggleTaken = (id) => {
    setMedicines(prev =>
      prev.map(m => {
        if (m.id === id) {
          const nextTaken = !m.taken;
          const timeStr = nextTaken
            ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : null;

          if (nextTaken && soundEnabled) {
            playSuccessChime();
          }

          return {
            ...m,
            taken: nextTaken,
            takenAt: timeStr
          };
        }
        return m;
      })
    );
  };

  // Reset daily doses (optional helper, e.g. at midnight or manual)
  const resetDailyDoses = () => {
    setMedicines(prev =>
      prev.map(m => ({
        ...m,
        taken: false,
        takenAt: null
      }))
    );
  };

  return (
    <MedicinesContext.Provider
      value={{
        medicines,
        addMedicine,
        removeMedicine,
        toggleTaken,
        resetDailyDoses,
        interactionAlerts
      }}
    >
      {children}
    </MedicinesContext.Provider>
  );
}

export function useMedicines() {
  const context = useContext(MedicinesContext);
  if (!context) {
    throw new Error('useMedicines must be used within a MedicinesProvider');
  }
  return context;
}

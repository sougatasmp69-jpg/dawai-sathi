import React, { createContext, useContext, useState, useEffect } from 'react';

const AccessibilityContext = createContext();

export function AccessibilityProvider({ children }) {
  // Text size: 'normal' (22px body), 'large' (26px body), 'xlarge' (30px body)
  const [textSize, setTextSize] = useState(() => {
    return localStorage.getItem('dawaisathi_text_size') || 'normal';
  });

  // Theme: 'warm' (Warm Cream High-Contrast), 'dark' (OLED Dark High-Contrast), 'contrast' (Yellow on Black)
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('dawaisathi_theme') || 'warm';
  });

  // Sound chime toggle
  const [soundEnabled, setSoundEnabled] = useState(() => {
    return localStorage.getItem('dawaisathi_sound') !== 'false';
  });

  // Calm Mode (turns off all animations/motion for sensitive elders)
  const [calmMode, setCalmMode] = useState(() => {
    return localStorage.getItem('dawaisathi_calm_mode') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('dawaisathi_text_size', textSize);
    const root = document.documentElement;
    root.classList.remove('text-size-normal', 'text-size-large', 'text-size-xlarge');
    root.classList.add(`text-size-${textSize}`);
  }, [textSize]);

  useEffect(() => {
    localStorage.setItem('dawaisathi_theme', theme);
    const root = document.documentElement;
    root.classList.remove('theme-warm', 'theme-dark', 'theme-contrast');
    root.classList.add(`theme-${theme}`);
    
    if (theme === 'dark' || theme === 'contrast') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('dawaisathi_sound', soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    localStorage.setItem('dawaisathi_calm_mode', calmMode);
    const root = document.documentElement;
    if (calmMode) {
      root.classList.add('calm-mode');
    } else {
      root.classList.remove('calm-mode');
    }
  }, [calmMode]);

  const triggerHaptic = (pattern = 25) => {
    if (calmMode) return;
    try {
      if ('vibrate' in navigator) {
        navigator.vibrate(pattern);
      }
    } catch (e) {}
  };

  const increaseTextSize = () => {
    triggerHaptic(15);
    if (textSize === 'normal') setTextSize('large');
    else if (textSize === 'large') setTextSize('xlarge');
  };

  const decreaseTextSize = () => {
    triggerHaptic(15);
    if (textSize === 'xlarge') setTextSize('large');
    else if (textSize === 'large') setTextSize('normal');
  };

  const cycleTheme = () => {
    triggerHaptic(20);
    if (theme === 'warm') setTheme('dark');
    else if (theme === 'dark') setTheme('contrast');
    else setTheme('warm');
  };

  const toggleCalmMode = () => {
    triggerHaptic(30);
    setCalmMode(prev => !prev);
  };

  return (
    <AccessibilityContext.Provider
      value={{
        textSize,
        setTextSize,
        increaseTextSize,
        decreaseTextSize,
        theme,
        setTheme,
        cycleTheme,
        soundEnabled,
        setSoundEnabled,
        calmMode,
        toggleCalmMode,
        triggerHaptic
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
}

// Web Speech API Utilities: Text-to-Speech (TTS) & Speech-to-Text (STT)

let activeUtterance = null;
let sequenceController = { cancelled: false };

/**
 * Reads aloud text clearly for elderly users with controlled speech rate and pitch
 */
export function speakText(text, language = 'en', onStart = null, onEnd = null) {
  if (!('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported in this browser.');
    if (onEnd) onEnd();
    return;
  }

  // Stop any currently playing speech or sequence
  stopSpeaking();

  if (!text || text.trim() === '') {
    if (onEnd) onEnd();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  activeUtterance = utterance;

  // Elderly comprehension parameters: slightly slower pace (0.86), friendly pitch
  utterance.rate = 0.86;
  utterance.pitch = 1.0;
  utterance.lang = language === 'hi' ? 'hi-IN' : 'en-IN';

  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    const targetLang = language === 'hi' ? 'hi' : 'en';
    const bestVoice = voices.find(v => v.lang.toLowerCase().startsWith(targetLang));
    if (bestVoice) {
      utterance.voice = bestVoice;
    }
  }

  utterance.onstart = () => {
    if (onStart) onStart();
  };

  utterance.onend = () => {
    activeUtterance = null;
    if (onEnd) onEnd();
  };

  utterance.onerror = (e) => {
    console.warn('Speech synthesis error:', e);
    activeUtterance = null;
    if (onEnd) onEnd();
  };

  window.speechSynthesis.speak(utterance);
}

/**
 * Speaks an array of sentences one by one, notifying the active index for live highlighting
 */
export function speakSentenceSequence(sentences, language = 'en', onSentenceChange = null, onComplete = null) {
  stopSpeaking();

  if (!sentences || sentences.length === 0 || !('speechSynthesis' in window)) {
    if (onComplete) onComplete();
    return;
  }

  sequenceController = { cancelled: false };
  const controller = sequenceController;

  let currentIndex = 0;

  function speakNext() {
    if (controller.cancelled || currentIndex >= sentences.length) {
      if (onSentenceChange) onSentenceChange(-1);
      if (onComplete) onComplete();
      return;
    }

    const currentText = sentences[currentIndex];
    if (onSentenceChange) onSentenceChange(currentIndex);

    const utterance = new SpeechSynthesisUtterance(currentText);
    activeUtterance = utterance;
    utterance.rate = 0.86;
    utterance.pitch = 1.0;
    utterance.lang = language === 'hi' ? 'hi-IN' : 'en-IN';

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const targetLang = language === 'hi' ? 'hi' : 'en';
      const bestVoice = voices.find(v => v.lang.toLowerCase().startsWith(targetLang));
      if (bestVoice) utterance.voice = bestVoice;
    }

    utterance.onend = () => {
      if (controller.cancelled) return;
      currentIndex++;
      speakNext();
    };

    utterance.onerror = (err) => {
      console.warn('Utterance error in sequence:', err);
      if (controller.cancelled) return;
      currentIndex++;
      speakNext();
    };

    window.speechSynthesis.speak(utterance);
  }

  speakNext();
}

/**
 * Stops any ongoing speech synthesis
 */
export function stopSpeaking() {
  sequenceController.cancelled = true;
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    activeUtterance = null;
  }
}

/**
 * Check if speech synthesis is currently speaking
 */
export function isSpeaking() {
  return 'speechSynthesis' in window && window.speechSynthesis.speaking;
}

/**
 * Web Speech Recognition helper for voice input & voice assistant commands
 */
export function startVoiceRecognition({ language = 'en', onResult, onError, onEnd }) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    if (onError) onError('Voice input is not supported in this browser. Please type your search.');
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    if (onResult) onResult(transcript);
  };

  recognition.onerror = (event) => {
    console.warn('Speech recognition error:', event.error);
    if (onError) onError(event.error);
  };

  recognition.onend = () => {
    if (onEnd) onEnd();
  };

  try {
    recognition.start();
    return recognition;
  } catch (err) {
    console.error('Could not start recognition:', err);
    if (onError) onError(err.message);
    return null;
  }
}

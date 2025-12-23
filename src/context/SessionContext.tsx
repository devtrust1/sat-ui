'use client';

import { Message } from '@/features/user/types/session.types';
import React, { createContext, useContext, useReducer, useCallback } from 'react';

interface WhiteboardData {
  canvasData: string;
  textContent: string;
}

interface PendingWhiteboardData {
  imageData: string; // Base64 canvas image
  textContent: string; // Extracted text from whiteboard
}

interface SessionState {
  currentSessionId: string | null;
  messages: Message[];
  sessionTime: number;
  isSessionEnded: boolean;
  isAIResponding: boolean;
  whiteboardData: WhiteboardData | null;
  isViewOnlyMode: boolean;
  targetMessageId: string | null;
  playingMessageId: string | null;
  pendingWhiteboardData: PendingWhiteboardData | null; // For chat-style preview before sending
}

type SessionAction =
  | { type: 'SET_SESSION'; payload: { sessionId: string; isEnded: boolean } }
  | { type: 'SET_MESSAGES'; payload: Message[] }
  | { type: 'UPDATE_MESSAGES'; payload: (prev: Message[]) => Message[] }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'SET_SESSION_TIME'; payload: number }
  | { type: 'UPDATE_SESSION_TIME'; payload: (prev: number) => number }
  | { type: 'SET_AI_RESPONDING'; payload: boolean }
  | { type: 'SET_WHITEBOARD_DATA'; payload: WhiteboardData | null }
  | { type: 'SET_VIEW_ONLY_MODE'; payload: boolean }
  | { type: 'SET_TARGET_MESSAGE'; payload: string | null }
  | { type: 'SET_PLAYING_MESSAGE'; payload: string | null }
  | { type: 'SET_PENDING_WHITEBOARD'; payload: PendingWhiteboardData | null }
  | { type: 'RESET_SESSION' };

const initialState: SessionState = {
  currentSessionId: null,
  messages: [],
  sessionTime: 0,
  isSessionEnded: true,
  isAIResponding: false,
  whiteboardData: null,
  isViewOnlyMode: false,
  targetMessageId: null,
  playingMessageId: null,
  pendingWhiteboardData: null,
};

function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'SET_SESSION':
      return {
        ...state,
        currentSessionId: action.payload.sessionId,
        isSessionEnded: action.payload.isEnded,
      };
    case 'SET_MESSAGES':
      return { ...state, messages: action.payload };
    case 'UPDATE_MESSAGES':
      return { ...state, messages: action.payload(state.messages) };
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] };
    case 'SET_SESSION_TIME':
      return { ...state, sessionTime: action.payload };
    case 'UPDATE_SESSION_TIME':
      return { ...state, sessionTime: action.payload(state.sessionTime) };
    case 'SET_AI_RESPONDING':
      return { ...state, isAIResponding: action.payload };
    case 'SET_WHITEBOARD_DATA':
      return { ...state, whiteboardData: action.payload };
    case 'SET_VIEW_ONLY_MODE':
      return { ...state, isViewOnlyMode: action.payload };
    case 'SET_TARGET_MESSAGE':
      return { ...state, targetMessageId: action.payload };
    case 'SET_PLAYING_MESSAGE':
      return { ...state, playingMessageId: action.payload };
    case 'SET_PENDING_WHITEBOARD':
      return { ...state, pendingWhiteboardData: action.payload };
    case 'RESET_SESSION':
      return initialState;
    default:
      return state;
  }
}

interface SessionContextType extends SessionState {
  dispatch: React.Dispatch<SessionAction>;
  setSession: (sessionId: string, isEnded: boolean) => void;
  addMessage: (message: Message) => void;
  setMessages: (messages: Message[] | ((prev: Message[]) => Message[])) => void;
  setSessionTime: (time: number | ((prev: number) => number)) => void;
  setAIResponding: (responding: boolean) => void;
  setWhiteboardData: (data: WhiteboardData | null) => void;
  setViewOnlyMode: (viewOnly: boolean) => void;
  setTargetMessage: (messageId: string | null) => void;
  setPlayingMessage: (messageId: string | null) => void;
  setPendingWhiteboardData: (data: PendingWhiteboardData | null) => void;
  resetSession: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(sessionReducer, initialState);

  const setSession = useCallback((sessionId: string, isEnded: boolean) => {
    dispatch({ type: 'SET_SESSION', payload: { sessionId, isEnded } });
  }, []);

  const addMessage = useCallback((message: Message) => {
    dispatch({ type: 'ADD_MESSAGE', payload: message });
  }, []);

  const setMessages = useCallback((messages: Message[] | ((prev: Message[]) => Message[])) => {
    if (typeof messages === 'function') {
      dispatch({ type: 'UPDATE_MESSAGES', payload: messages });
    } else {
      dispatch({ type: 'SET_MESSAGES', payload: messages });
    }
  }, []);

  const setSessionTime = useCallback((time: number | ((prev: number) => number)) => {
    if (typeof time === 'function') {
      dispatch({ type: 'UPDATE_SESSION_TIME', payload: time });
    } else {
      dispatch({ type: 'SET_SESSION_TIME', payload: time });
    }
  }, []);

  const setAIResponding = useCallback((responding: boolean) => {
    dispatch({ type: 'SET_AI_RESPONDING', payload: responding });
  }, []);

  const setWhiteboardData = useCallback((data: WhiteboardData | null) => {
    dispatch({ type: 'SET_WHITEBOARD_DATA', payload: data });
  }, []);

  const setViewOnlyMode = useCallback((viewOnly: boolean) => {
    dispatch({ type: 'SET_VIEW_ONLY_MODE', payload: viewOnly });
  }, []);

  const setTargetMessage = useCallback((messageId: string | null) => {
    dispatch({ type: 'SET_TARGET_MESSAGE', payload: messageId });
  }, []);

  const setPlayingMessage = useCallback((messageId: string | null) => {
    dispatch({ type: 'SET_PLAYING_MESSAGE', payload: messageId });
  }, []);

  const setPendingWhiteboardData = useCallback((data: PendingWhiteboardData | null) => {
    dispatch({ type: 'SET_PENDING_WHITEBOARD', payload: data });
  }, []);

  const resetSession = useCallback(() => {
    dispatch({ type: 'RESET_SESSION' });
  }, []);

  return (
    <SessionContext.Provider
      value={{
        ...state,
        dispatch,
        setSession,
        addMessage,
        setMessages,
        setSessionTime,
        setAIResponding,
        setWhiteboardData,
        setViewOnlyMode,
        setTargetMessage,
        setPlayingMessage,
        setPendingWhiteboardData,
        resetSession,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}

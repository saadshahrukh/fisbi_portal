import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  socket: null,
  connected: false,
  userId: null,
  notifications: [],
  messages: [],
};

const socketSlice = createSlice({
  name: 'socket',
  initialState,
  reducers: {
    setSocket: (state, action) => {
      state.socket = action.payload;
    },
    setConnected: (state, action) => {
      state.connected = action.payload;
    },
    setUserId: (state, action) => {
      state.userId = action.payload;
    },
    addNotification: (state, action) => {
      state.notifications.push(action.payload);
    },
    addMessage: (state, action) => {
      // state.messages.push(action.payload);
      if (Array.isArray(action.payload)) {
        state.messages.push(...action.payload);
      } else {
        state.messages.push(action.payload);
      }
    },
    updateMessageDelivery: (state, action) => {
      const message = state.messages.find((msg) => msg.id === action.payload.id);
      if (message) {
        message.deliveredTo = action.payload.deliveredTo;
      }
    },
    updateMessageSeen: (state, action) => {
      const message = state.messages.find((msg) => msg.id === action.payload.messageId);
      if (message) {
        message.seenBy.push(action.payload.userId);
      }
    },
  },
});

export const {
  setSocket,
  setConnected,
  setUserId,
  addNotification,
  addMessage,
  updateMessageDelivery,
  updateMessageSeen,
} = socketSlice.actions;

export default socketSlice.reducer;
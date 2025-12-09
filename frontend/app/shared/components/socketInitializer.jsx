'use client';

import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { initializeSocket } from '../../redux/thunks/socketThunks';

const SocketInitializer = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const userId = localStorage.getItem('id');

    if (token && userId) {
      dispatch(initializeSocket(userId)); 
    }
  }, [dispatch]);

  return null;
};

export default SocketInitializer;
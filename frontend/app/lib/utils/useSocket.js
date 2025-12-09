import { useEffect, useState } from 'react';
import io from 'socket.io-client';

let socket;

const useSocket = (userId, isAuthenticated) => {
    const [messages, setMessages] = useState([]);

    useEffect(() => {
        if (isAuthenticated && userId) {
            socket = io('http://localhost:3005'); // Your socket server URL
            socket.emit('setUserId', userId);
            socket.on('newMessage', (message) => {
                console.log('New message received:', message);
                setMessages((prevMessages) => [...prevMessages, message]);
            });

            socket.on('messageDelivered', (message) => {
                console.log('Message delivered:', message);
            });
            socket.on('messageFromBackend', (message) => {
                console.log('messageFromBackend:', message);
            });

            return () => {
                socket.off('newMessage');
                socket.off('messageDelivered');
                socket.disconnect(); // Disconnect the socket connection
            };
        }
    }, [isAuthenticated, userId]);

    const sendMessage = (chatRoomId, senderId, content, type, documentUrl) => {
        if (socket) {
            const message = { chatRoomId, senderId, content, type, documentUrl };
            socket.emit('sendMessage', message);
        }
    };

    return { messages, sendMessage };
};

export default useSocket;

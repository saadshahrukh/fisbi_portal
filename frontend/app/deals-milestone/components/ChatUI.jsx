"use client";
import React, { useState, useEffect, useRef } from "react";
import { AiOutlineSend } from "react-icons/ai";
import { BiCrown } from "react-icons/bi";
import { FiImage } from "react-icons/fi";
import { HiOutlineDocument } from "react-icons/hi";
import { useDispatch, useSelector } from "react-redux";
import {
  addMessage,
  updateMessageDelivery,
  updateMessageSeen,
} from "@/app/redux/slices/socketSlice";
import styles from "@/app/styles/styles";

export const Chat = ({ chatRoomId }) => {
  const dispatch = useDispatch();
  const socket = useSelector((state) => state.socket.socket); // Reuse the existing socket
  const messages = useSelector((state) => state.socket.messages); // Messages from Redux store
  const [input, setInput] = useState(""); // Stores user input
  const messagesEndRef = useRef(null); // Scroll ref

  const currentUser = {
    id: localStorage.getItem("id"),
    name: localStorage.getItem("username"),
    avatar: "https://via.placeholder.com/40",
  };

  // Join the chat room when the component mounts
  useEffect(() => {
    if (socket && chatRoomId?.dealID) {
      socket.emit("getMessages", { chatRoomId: chatRoomId?.dealID });
      socket.emit("joinRoom", chatRoomId?.dealID);
    }

    return () => {
      // Leave the room when the component unmounts (optional)
      if (socket && chatRoomId?.dealID) {
        socket.emit("leaveRoom", chatRoomId?.dealID);
      }
    };
  }, [socket, chatRoomId]);

  // Handle incoming messages
  useEffect(() => {
    if (socket) {
      socket.on("newMessage", (message) => {
        dispatch(addMessage(message));
      });

      socket.on("messagesFetched", (messages) => {
        console.log(messages);
        dispatch(addMessage(messages)); // Update Redux store with fetched messages
      });
      socket.on("messageDelivered", (message) => {
        dispatch(updateMessageDelivery(message));
      });

      socket.on("messageSeenUpdate", ({ messageId, userId }) => {
        dispatch(updateMessageSeen({ messageId, userId }));
      });

      return () => {
        // Clean up event listeners when the component unmounts
        socket.off("newMessage");
        socket.off("messageDelivered");
        socket.off("messageSeenUpdate");
      };
    }
  }, [socket, dispatch]);

  // Scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle sending a message
  const sendMessage = () => {
    if (input.trim() === "") return;

    const newMessage = {
      chatRoomId: chatRoomId?.dealID,
      senderId: currentUser.id,
      username: currentUser.username,
      content: input,
      type: "text", // or "image", "document", etc.
      documentUrl: null, // Add URL if it's a document or image
      avatar: localStorage.getItem("profile"),
    };

    // Emit the message to the backend
    socket.emit("sendMessage", newMessage);
    setInput("");
  };

  return (
    <div className="flex flex-col h-screen bg-white rounded-lg shadow-lg p-5 ">
      {/* Chat Header */}
      <div className="flex items-center justify-between pb-2 border-b border-gray-300 mb-4">
        <h2 className={`${styles.heading6} text-gray-700`}>Chat</h2>
        <div className="flex gap-2">
          {[...Array(3)].map((_, index) => (
            <img
              key={index}
              src="https://openui.fly.dev/openui/24x24.svg?text=👤"
              alt="User"
              className="w-8 h-8 rounded-full"
            />
          ))}
        </div>
      </div>

      {/* Messages Section */}
      <div className="flex-1 overflow-y-auto space-y-6 custom-scrollbar">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start space-x-3 ${
              msg.senderId === currentUser.id ? "justify-end" : ""
            }`}
          >
            {msg.senderId !== currentUser.id && (
              <img
                src={msg?.avatar}
                alt={msg.username}
                className="w-10 h-10 rounded-full"
              />
            )}

            <div className="flex flex-col space-y-1 max-w-xs">
              <div
                className={`flex items-center ${
                  msg.senderId === currentUser.id ? "justify-end" : ""
                }`}
              >
                <p className={`${styles.buttonText}`}>{msg.username}</p>
                {msg.senderId !== currentUser.id && (
                  <BiCrown className="text-blue-600 ml-2" />
                )}
              </div>

              <div
                className={`p-5 shadow-md ${
                  msg.senderId === currentUser.id
                    ? "bg-dark-slate-blue text-white rounded-l-2xl rounded-br-2xl"
                    : "bg-dark-slate-blue-100 text-gray rounded-r-2xl rounded-bl-2xl"
                }`}
              >
                <p
                  className={`${styles.inputText} ${
                    msg.senderId === currentUser.id ? "text-white" : "text-gray"
                  }`}
                >
                  {msg.content}
                </p>
              </div>

              <span className="text-xs text-gray-500 self-start">
                {new Date(msg.sentAt).toLocaleTimeString()}
              </span>
            </div>

            {msg.senderId === currentUser.id && (
              <img
                src={msg.avatar}
                alt="Me"
                className="w-10 h-10 rounded-full"
              />
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Section */}
      <div className="mt-4 flex items-center space-x-3 border-gray-400 border-2 p-2 rounded-lg shadow-md">
        <input
          type="text"
          placeholder="Write Something..."
          className={`${styles.inputText} flex-1 bg-transparent border-none focus:ring-0 focus:outline-none text-gray-700 placeholder-gray-500`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button className="text-gray-500 hover:text-dark-slate-blue">
          <HiOutlineDocument className="w-5 h-5" />
        </button>
        <button className="text-gray-500 hover:text-dark-slate-blue">
          <FiImage className="w-5 h-5" />
        </button>
        <button
          className="bg-dark-slate-blue text-white p-2 rounded-full hover:bg-dark-slate-blue-600"
          onClick={sendMessage}
        >
          <AiOutlineSend className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

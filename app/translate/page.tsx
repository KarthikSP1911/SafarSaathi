'use client';

import { apiUrl } from "@/lib/api-client";
import { useState, useEffect, FormEvent, useRef } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Globe, Send, MessageCircle, RefreshCw, ChevronDown, Check } from 'lucide-react';

// Types
interface Message {
  id: number;
  sender: string;
  senderType: string;
  content: string;
  originalContent: string;
  originalLanguage: string;
  translatedLanguage: string;
  timestamp: string;
}

export default function AnonymousChat() {
  // State
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [userType, setUserType] = useState<'traveller' | 'native'>('traveller');
  const [userName, setUserName] = useState('Anonymous');
  const [languages, setLanguages] = useState<Record<string, string>>({});
  const [selectedLanguage, setSelectedLanguage] = useState('en-IN');
  const [isLoading, setIsLoading] = useState(false);
  const [sendError, setSendError] = useState('');
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Initialize
  useEffect(() => {
    fetchMessages();
    fetchLanguages();
    
    // Auto refresh messages every 5 seconds
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, []);
  
  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  const fetchLanguages = async () => {
    try {
      const response = await axios.get(apiUrl(`supported-languages`));
      if (response.data.success) {
        setLanguages(response.data.languages);
      }
    } catch (err) {
      console.error('Failed to fetch languages:', err);
    }
  };
  
  const fetchMessages = async () => {
    try {
      const response = await axios.get(apiUrl(`messages`));
      if (response.data.success) {
        setMessages(response.data.messages);
      }
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  };
  
  const sendMessage = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!newMessage.trim()) return;
    
    try {
      setIsLoading(true);
      setSendError('');
      
      const response = await axios.post(
        apiUrl(`messages`),
        {
          message: newMessage,
          originalLang: 'auto',
          targetLang: selectedLanguage,
          senderType: userType,
          senderName: userName || 'Anonymous'
        }
      );
      
      if (response.data.success) {
        setNewMessage('');
        fetchMessages(); // Refresh messages
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      setSendError((axios.isAxiosError(err) && err.response?.data?.error) || 'Message could not be sent.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  const handleRefresh = () => {
    fetchMessages();
  };
  
  const toggleLanguageDropdown = () => {
    setShowLanguageDropdown(!showLanguageDropdown);
  };
  
  const selectLanguage = (code: string) => {
    setSelectedLanguage(code);
    setShowLanguageDropdown(false);
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-teal-50 to-emerald-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-teal-600 to-emerald-700 text-white p-4 shadow-md">
        <div className="container mx-auto flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center space-x-2">
            <Globe className="h-6 w-6" />
            <h1 className="text-xl font-bold">Live Translation Chat</h1>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* User type selector */}
            <div className="flex items-center space-x-2 bg-white/20 rounded-md p-2">
              <button
                className={`px-3 py-1 rounded-md transition-colors ${
                  userType === 'traveller' ? 'bg-white text-teal-700' : 'text-white'
                }`}
                onClick={() => setUserType('traveller')}
              >
                Traveller
              </button>
              <button
                className={`px-3 py-1 rounded-md transition-colors ${
                  userType === 'native' ? 'bg-white text-teal-700' : 'text-white'
                }`}
                onClick={() => setUserType('native')}
              >
                Native
              </button>
            </div>
            
            {/* Language selector */}
            <div className="relative">
              <button
                className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 rounded-md px-3 py-2 transition-colors"
                onClick={toggleLanguageDropdown}
              >
                <span>{languages[selectedLanguage] || 'Select Language'}</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              
              {showLanguageDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg overflow-hidden z-10">
                  <div className="py-1 max-h-60 overflow-y-auto">
                    {Object.entries(languages).map(([code, name]) => (
                      <button
                        key={code}
                        className={`flex items-center w-full px-4 py-2 text-sm text-left ${
                          selectedLanguage === code
                            ? 'bg-teal-100 text-teal-700'
                            : 'hover:bg-gray-100 text-gray-700'
                        }`}
                        onClick={() => selectLanguage(code)}
                      >
                        {name}
                        {selectedLanguage === code && (
                          <Check className="h-4 w-4 ml-auto" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            {/* Refresh button */}
            <button
              className="bg-white/20 hover:bg-white/30 p-2 rounded-full transition-colors"
              onClick={handleRefresh}
              title="Refresh messages"
            >
              <RefreshCw className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>
      
      {/* Name input */}
      <div className="bg-white shadow-sm p-3 border-b">
        <div className="container mx-auto flex flex-wrap items-center gap-y-2">
          <label className="text-gray-700 mr-2">Your Name:</label>
          <input
            type="text"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Enter your name"
            className="border rounded-md px-3 py-1 flex-1 max-w-xs"
          />
          <span className="ml-2 text-sm text-gray-500">
            Chatting as: <span className="font-medium">{userType === 'traveller' ? 'Traveller' : 'Native'}</span>
          </span>
        </div>
      </div>
      
      {/* Chat container */}
      <div className="flex-1 overflow-hidden container mx-auto p-4">
        <div className="bg-white rounded-lg shadow-md h-full flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <MessageCircle className="h-12 w-12 mb-2 text-gray-300" />
                <p>No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.senderType === userType ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs md:max-w-md lg:max-w-lg rounded-lg p-3 ${
                      message.senderType === userType
                        ? 'bg-teal-600 text-white'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-sm">
                        {message.sender} ({message.senderType})
                      </span>
                      <span className="text-xs opacity-70">
                        {formatTime(message.timestamp)}
                      </span>
                    </div>
                    
                    <p className="mb-1">{message.content}</p>
                    
                    <div className="text-xs mt-1 opacity-70 italic">
                      Original ({message.originalLanguage}): {message.originalContent}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
          
          {/* Message input */}
          <div className="border-t p-3">
            {sendError && <p role="alert" className="mb-2 rounded bg-red-50 px-3 py-2 text-sm text-red-700">{sendError}</p>}
            <form onSubmit={sendMessage} className="flex items-center space-x-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
                disabled={isLoading}
              />
              <button
                type="submit"
                className={`bg-teal-600 text-white rounded-md px-4 py-2 flex items-center ${
                  isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-teal-700'
                }`}
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Translating...
                  </span>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-1" />
                    Send
                  </>
                )}
              </button>
            </form>
            <div className="mt-2 text-xs text-gray-500 flex items-center">
              <Globe className="h-3 w-3 mr-1" />
              Messages will be automatically translated to {languages[selectedLanguage] || selectedLanguage}
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="bg-gray-800 text-white py-2 text-center text-xs">
        <div className="container mx-auto">
          <p>Powered by Sarvam AI Translation • Supports multiple Indian languages</p>
        </div>
      </footer>
    </div>
  );
}
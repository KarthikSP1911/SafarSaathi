"use client"
import { useState, useEffect, useRef } from 'react';
import { askVoiceGuide, playClips } from '@/lib/audio';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
    const [isRecording, setIsRecording] = useState(false);
    const [messages, setMessages] = useState<{ text: string, isUser: boolean }[]>([]);
    const [status, setStatus] = useState('idle');
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            mediaRecorderRef.current.ondataavailable = (event) => audioChunksRef.current.push(event.data);
            mediaRecorderRef.current.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorderRef.current?.mimeType });
                audioChunksRef.current = [];
                sendAudio(audioBlob);
                stream.getTracks().forEach(track => track.stop());
            };
            mediaRecorderRef.current.start();
            setIsRecording(true);
            setStatus('recording');
        } catch (error) {
            console.error('Error starting recording:', error);
            setStatus('error');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            setStatus('processing');
        }
    };

    const sendAudio = async (audioBlob: Blob) => {
        try {
            const history = messages.map((m) => ({ role: m.isUser ? 'user' as const : 'assistant' as const, content: m.text }));
            const reply = await askVoiceGuide(audioBlob, history);
            setMessages(prev => [
                ...prev,
                { text: reply.original_text, isUser: true },
                { text: reply.text, isUser: false }
            ]);
            playClips(reply.audio_chunks);
            setStatus('idle');
        } catch (error) {
            console.error('Error:', error);
            const reason = error instanceof Error ? error.message : 'Voice request failed';
            setMessages(prev => [...prev, { text: `Error: ${reason}`, isUser: false }]);
            setStatus('error');
        }
    };

    const getStatusText = () => {
        switch (status) {
            case 'idle': return 'Ready';
            case 'connected': return 'Connected';
            case 'recording': return 'Recording...';
            case 'processing': return 'Processing...';
            case 'error': return 'Error';
            default: return status;
        }
    };

    const getStatusColor = () => {
        switch (status) {
            case 'idle': return 'bg-green-500';
            case 'connected': return 'bg-green-500';
            case 'recording': return 'bg-red-500';
            case 'processing': return 'bg-emerald-500';
            case 'error': return 'bg-red-600';
            default: return 'bg-gray-500';
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-4 flex flex-col items-center">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-white">
                    <h1 className="text-2xl font-bold text-center">Travel Guide Voice Chatbot</h1>
                    <p className="text-green-100 text-center text-sm mt-1">Ask me anything about your travel destination</p>
                </div>
                
                {/* Messages */}
                <div className="h-96 overflow-y-auto p-4 bg-green-50">
                    <AnimatePresence>
                        {messages.length === 0 ? (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex flex-col items-center justify-center h-full text-center text-gray-500"
                            >
                                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-3">
                                    <Mic className="w-8 h-8 text-green-500" />
                                </div>
                                <p>Tap the microphone button to start asking questions about your travel destination</p>
                            </motion.div>
                        ) : (
                            messages.map((msg, index) => (
                                <motion.div 
                                    key={index}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className={`mb-3 max-w-[85%] ${msg.isUser ? 'ml-auto' : 'mr-auto'}`}
                                >
                                    <div className={`p-3 rounded-2xl ${
                                        msg.isUser 
                                            ? 'bg-green-500 text-white rounded-tr-none' 
                                            : 'bg-white border border-green-200 rounded-tl-none'
                                    }`}>
                                        {msg.text}
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </AnimatePresence>
                    <div ref={messagesEndRef} />
                </div>
                
                {/* Controls */}
                <div className="p-4 border-t border-green-100 bg-white">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center">
                            <div className={`w-3 h-3 rounded-full mr-2 ${getStatusColor()}`}></div>
                            <span className="text-sm text-gray-600">{getStatusText()}</span>
                        </div>
                        
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={isRecording ? stopRecording : startRecording}
                            className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors ${
                                isRecording 
                                    ? 'bg-red-500 hover:bg-red-600' 
                                    : 'bg-green-500 hover:bg-green-600'
                            }`}
                            disabled={status === 'processing'}
                        >
                            {status === 'processing' ? (
                                <Loader2 className="w-6 h-6 text-white animate-spin" />
                            ) : isRecording ? (
                                <MicOff className="w-6 h-6 text-white" />
                            ) : (
                                <Mic className="w-6 h-6 text-white" />
                            )}
                        </motion.button>
                    </div>
                </div>
            </div>
        </div>
    );
}
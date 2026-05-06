"use client";

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, User, Loader2 } from 'lucide-react';
import { usePathname } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import api from '@/services/api';

const ChatbotWidget = () => {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'model', parts: [{ text: 'Xin chào! Tôi là trợ lý AI của FixNow. Tôi có thể giúp gì cho bạn về dịch vụ sửa xe hay tìm kiếm phụ tùng không?' }] }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    // Hide widget on admin and dashboard pages
    if (pathname?.startsWith('/admin') || pathname?.startsWith('/dashboard')) {
        return null;
    }

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMsg = input.trim();
        setInput('');
        
        // Add user message to UI
        const newHistory = [...messages, { role: 'user', parts: [{ text: userMsg }] }];
        setMessages(newHistory);
        setIsLoading(true);

        try {
            // Send to backend
            const res = await api.post('/chat', {
                message: userMsg,
                // Send history excluding the absolute first greeting if it confuses Gemini (Gemini history must start with user)
                history: newHistory.slice(1, -1) // skip first model greeting, and exclude current user message
            });

            // Add bot response to UI
            setMessages(prev => [
                ...prev, 
                { role: 'model', parts: [{ text: res.data.message }] }
            ]);
        } catch (error) {
            console.error('Chat error:', error.message || 'Network Error');
            setMessages(prev => [
                ...prev, 
                { role: 'model', parts: [{ text: 'Xin lỗi, kết nối tới máy chủ hiện đang bị gián đoạn. Vui lòng thử lại sau.' }] }
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="mb-4 w-[350px] sm:w-[400px] h-[500px] max-h-[80vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-200"
                    >
                        {/* Header */}
                        <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <div className="bg-accent-500 p-1.5 rounded-lg text-slate-900">
                                    <Bot size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm">Trợ lý ảo FixNow</h3>
                                    <p className="text-[10px] text-slate-400">Được hỗ trợ bởi AI</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setIsOpen(false)}
                                className="p-1 hover:bg-white/10 rounded-md transition-colors text-slate-300 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                            {messages.map((msg, idx) => {
                                const isUser = msg.role === 'user';
                                return (
                                    <div key={idx} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`flex max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                                            <div className={`flex-shrink-0 mt-1 ${isUser ? 'ml-2' : 'mr-2'}`}>
                                                {isUser ? (
                                                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                                                        <User size={16} />
                                                    </div>
                                                ) : (
                                                    <div className="w-8 h-8 rounded-full bg-accent-100 flex items-center justify-center text-accent-600">
                                                        <Bot size={16} />
                                                    </div>
                                                )}
                                            </div>
                                            <div 
                                                className={`p-3 rounded-2xl text-sm ${
                                                    isUser 
                                                        ? 'bg-slate-900 text-white rounded-tr-sm' 
                                                        : 'bg-white border border-slate-200 text-slate-700 rounded-tl-sm shadow-sm prose prose-sm prose-p:leading-relaxed prose-pre:bg-slate-800 prose-pre:text-slate-100'
                                                }`}
                                            >
                                                {isUser ? (
                                                    msg.parts[0].text
                                                ) : (
                                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                        {msg.parts[0].text}
                                                    </ReactMarkdown>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="flex flex-row max-w-[85%]">
                                        <div className="flex-shrink-0 mt-1 mr-2">
                                            <div className="w-8 h-8 rounded-full bg-accent-100 flex items-center justify-center text-accent-600">
                                                <Bot size={16} />
                                            </div>
                                        </div>
                                        <div className="p-4 rounded-2xl bg-white border border-slate-200 text-slate-500 rounded-tl-sm shadow-sm flex items-center space-x-2">
                                            <Loader2 size={16} className="animate-spin" />
                                            <span className="text-xs font-medium">Đang suy nghĩ...</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-3 bg-white border-t border-slate-100">
                            <form 
                                onSubmit={handleSendMessage}
                                className="flex items-center bg-slate-50 border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-accent-500 focus-within:border-transparent transition-all"
                            >
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Nhập câu hỏi..."
                                    className="flex-1 bg-transparent border-none px-4 py-3 text-sm focus:outline-none text-slate-700"
                                    disabled={isLoading}
                                />
                                <button
                                    type="submit"
                                    disabled={!input.trim() || isLoading}
                                    className="p-3 text-slate-400 hover:text-accent-600 disabled:opacity-50 transition-colors"
                                >
                                    <Send size={18} />
                                </button>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Toggle Button */}
            <motion.button
                onClick={() => setIsOpen(!isOpen)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all ${
                    isOpen ? 'bg-slate-800 text-white rotate-90' : 'bg-slate-900 text-accent-500'
                }`}
            >
                {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
            </motion.button>
        </div>
    );
};

export default ChatbotWidget;

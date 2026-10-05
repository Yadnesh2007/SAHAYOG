import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  X, 
  Send, 
  CheckCheck, 
  Bot, 
  User, 
  ShieldCheck, 
  Sparkles,
  Phone,
  Paperclip,
  Minimize2,
  Maximize2
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

export function ChatWidget({ isOpenExternal, onCloseExternal, defaultRecipient }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeChannel, setActiveChannel] = useState('worker'); // 'worker' | 'bot'
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(1);

  const { bookings, currentUser } = useAppState();
  const messagesEndRef = useRef(null);

  // Sync external open state
  useEffect(() => {
    if (isOpenExternal !== undefined) {
      setIsOpen(isOpenExternal);
      if (isOpenExternal) setUnreadCount(0);
    }
  }, [isOpenExternal]);

  // Active technician from latest booking
  const activeBooking = bookings[0];
  const assignedWorker = activeBooking?.assignedWorkerId === 'w2' 
    ? activeBooking.backupWorker 
    : activeBooking?.primaryWorker || { name: 'Rahul Kumar', rating: 4.85 };

  // Chat message history
  const [messages, setMessages] = useState([
    {
      id: 'm1',
      sender: 'worker',
      senderName: assignedWorker.name,
      text: `Namaste Krishna ji, I have confirmed your ${activeBooking?.serviceName || 'Electrical Repair'} request. I am en route from Nigdi with the diagnostic multimeter.`,
      time: '18:32',
      channel: 'worker'
    },
    {
      id: 'm2',
      sender: 'customer',
      senderName: 'Krishna Patel',
      text: 'Thank you Rahul. Please call upon reaching Green Meadows Gate 2.',
      time: '18:34',
      channel: 'worker'
    },
    {
      id: 'm3',
      sender: 'worker',
      senderName: assignedWorker.name,
      text: 'Understood. Reaching in ~10 minutes. Also carrying extra 16A modular sockets.',
      time: '18:35',
      channel: 'worker'
    },
    // Bot channel initial message
    {
      id: 'b1',
      sender: 'bot',
      senderName: 'Sahayog Assistant',
      text: 'Welcome to Sahayog Citizen Helpdesk. How can I assist you with technician dispatch, bill splitting, or work verification?',
      time: '18:30',
      channel: 'bot'
    }
  ]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isOpen]);

  const handleSendMessage = (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const newMsg = {
      id: `m-${Date.now()}`,
      sender: 'customer',
      senderName: currentUser?.name || 'Citizen',
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      channel: activeChannel
    };

    setMessages(prev => [...prev, newMsg]);
    setInputText('');

    // Simulate response
    setIsTyping(true);
    setTimeout(() => {
      let replyText = '';
      if (activeChannel === 'worker') {
        if (text.toLowerCase().includes('switch') || text.toLowerCase().includes('part')) {
          replyText = `Yes, I am carrying ISI-certified Schneider 16A modular sockets and heavy copper cables. Price is MRP ₹180 with standard bill.`;
        } else if (text.toLowerCase().includes('upi') || text.toLowerCase().includes('pay')) {
          replyText = `Yes Krishna ji, you can scan my direct Sahayog UPI QR on-site via PhonePe, Google Pay, or Paytm. Zero extra fee.`;
        } else if (text.toLowerCase().includes('where') || text.toLowerCase().includes('eta')) {
          replyText = `Just crossed Pimpri flyover, approximately 4 minutes away from your society.`;
        } else {
          replyText = `Received your message. Proceeding according to cooperative safety guidelines.`;
        }
      } else {
        // Bot replies
        if (text.toLowerCase().includes('split') || text.toLowerCase().includes('bill')) {
          replyText = `You can split any completed service bill with flatmates directly in your Citizen Portal using the "Split Bill" button. Each member gets a custom UPI payment link.`;
        } else if (text.toLowerCase().includes('proof') || text.toLowerCase().includes('guarantee')) {
          replyText = `All Sahayog repairs mandate photographic Before/After logging and include a 30-day cooperative warranty protected by the PCMC council.`;
        } else {
          replyText = `Your inquiry has been logged in the cooperative citizen assistance ledger. Feel free to ask about warranties, emergency dispatch, or rates.`;
        }
      }

      setMessages(prev => [
        ...prev,
        {
          id: `reply-${Date.now()}`,
          sender: activeChannel === 'worker' ? 'worker' : 'bot',
          senderName: activeChannel === 'worker' ? assignedWorker.name : 'Sahayog Assistant',
          text: replyText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          channel: activeChannel
        }
      ]);
      setIsTyping(false);
    }, 1200);
  };

  const QUICK_PROMPTS_WORKER = [
    'Are you carrying the 16A modular switch?',
    'What is your current estimated arrival time?',
    'Can I settle payment directly via UPI QR?',
  ];

  const QUICK_PROMPTS_BOT = [
    'How does 30-day work warranty work?',
    'How do I split this bill with my flatmates?',
    'What if the technician is delayed?',
  ];

  const filteredMessages = messages.filter(m => m.channel === activeChannel);

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          onClick={() => {
            setIsOpen(true);
            setUnreadCount(0);
          }}
          className="fixed bottom-5 right-5 z-40 px-4 py-3 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-lg border border-slate-700 flex items-center gap-2.5 transition-all transform hover:scale-105 active:scale-95"
          title="Open Support & Technician Chat"
        >
          <div className="relative">
            <MessageSquare className="w-4 h-4 text-slate-200" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-emerald-500 text-white text-[9px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </div>
          <span>Direct Chat & Support</span>
        </button>
      )}

      {/* Main Chat Drawer/Box */}
      {isOpen && (
        <div className="fixed bottom-5 right-5 z-50 w-full max-w-sm sm:max-w-md bg-white rounded-xl shadow-2xl border border-slate-200 flex flex-col h-[520px] max-h-[85vh] animate-fadeIn">
          {/* Header */}
          <div className="p-3.5 bg-slate-900 text-white rounded-t-xl flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-200">
                {activeChannel === 'worker' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-slate-200" />}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold">
                    {activeChannel === 'worker' ? assignedWorker.name : 'Sahayog Support Bot'}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                </div>
                <p className="text-[10px] text-slate-400">
                  {activeChannel === 'worker' ? 'Assigned Field Technician' : 'Automated 24/7 Assistance'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setIsOpen(false);
                  if (onCloseExternal) onCloseExternal();
                }}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Channel Tabs */}
          <div className="flex border-b border-slate-200 bg-slate-50 text-xs font-semibold">
            <button
              onClick={() => setActiveChannel('worker')}
              className={`flex-1 py-2 text-center transition-colors border-b-2 ${
                activeChannel === 'worker'
                  ? 'border-slate-900 text-slate-900 bg-white font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              💬 Technician Chat
            </button>
            <button
              onClick={() => setActiveChannel('bot')}
              className={`flex-1 py-2 text-center transition-colors border-b-2 ${
                activeChannel === 'bot'
                  ? 'border-slate-900 text-slate-900 bg-white font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              🤖 Sahayog Helpdesk
            </button>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3 bg-slate-50/70 text-xs">
            {filteredMessages.map((msg) => {
              const isMe = msg.sender === 'customer';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[10px] text-slate-400 mb-0.5 px-1">
                    {msg.senderName} • {msg.time}
                  </span>
                  <div
                    className={`max-w-[82%] px-3 py-2 rounded-lg leading-relaxed shadow-2xs ${
                      isMe
                        ? 'bg-slate-900 text-white rounded-br-none'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-center gap-1 text-slate-400 text-[11px] italic px-1">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce delay-150" />
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce delay-300" />
                <span className="ml-1">
                  {activeChannel === 'worker' ? `${assignedWorker.name} is typing...` : 'Assistant searching cooperative records...'}
                </span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Query Chips */}
          <div className="px-3 py-2 bg-white border-t border-slate-200/80">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Suggested queries:
            </span>
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {(activeChannel === 'worker' ? QUICK_PROMPTS_WORKER : QUICK_PROMPTS_BOT).map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(prompt)}
                  className="whitespace-nowrap px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-medium transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-2.5 bg-white border-t border-slate-200 rounded-b-xl flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={activeChannel === 'worker' ? `Message ${assignedWorker.name}...` : "Ask Sahayog assistant..."}
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-700"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-semibold text-xs transition-colors flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

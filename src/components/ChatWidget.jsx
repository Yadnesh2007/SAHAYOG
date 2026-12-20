import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  MessageCircle,
  X,
  Send,
  Bot,
  User,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { useLanguage } from '../context/LanguageContext';
import { buildBookingSupportWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';

const detectWorkerReplyKey = (rawText) => {
  const text = rawText.toLowerCase();
  if (/switch|socket|part|16a|स्विच|स्वीच|सॉकेट|पुर्जे|सुटे/.test(text)) {
    return 'chat.replies.workerSwitch';
  }
  if (/upi|pay|qr|payment|भुगतान|पेमेंट|पैसे|देऊ|यूपीआई|यूपीआय/.test(text)) {
    return 'chat.replies.workerUpi';
  }
  if (/where|eta|time|arrive|arrival|reaching|कब|समय|कहाँ|पोहोच|वेळ|आगमन|पहुँच/.test(text)) {
    return 'chat.replies.workerEta';
  }
  return 'chat.replies.workerDefault';
};

const detectBotReplyKey = (rawText) => {
  const text = rawText.toLowerCase();
  if (/proof|guarantee|warranty|photo|वारंटी|वॉरंटी|गारंटी|हमी|प्रमाण|पुरावा|फोटो|varanti/.test(text)) {
    return 'chat.replies.botWarranty';
  }
  if (/split|bill|flatmate|roommate|share|बिल|बांट|वाट|फ्लॅटमेट|फ्लैटमेट/.test(text)) {
    return 'chat.replies.botSplit';
  }
  if (/delay|late|backup|standby|cancel|failover|देर|देरी|उशीर|बैकअप|बॅकअप|रद्द|ushir|deri/.test(text)) {
    return 'chat.replies.botDelay';
  }
  if (/emergency|urgent|power|water|आपात|आपत्कालीन|तातडी|बिजली|वीज|पाणी|पानी/.test(text)) {
    return 'chat.replies.botEmergency';
  }
  if (/price|rate|fee|commission|cost|charge|दर|शुल्क|कमीशन|कमिशन|खर्च|मूल्य|किंमत/.test(text)) {
    return 'chat.replies.botPricing';
  }
  if (/service|book|electric|plumb|clean|ac|cook|garden|सेवा|बुक|इलेक्ट्रिक|प्लंब|स्वच्छ|सफाई|एसी/.test(text)) {
    return 'chat.replies.botServices';
  }
  if (/contact|phone|email|address|office|helpline|संपर्क|फोन|ईमेल|पत्ता|पता|कार्यालय|हेल्पलाइन/.test(text)) {
    return 'chat.replies.botContact';
  }
  if (/about|sahayog|coop|mission|pcmc|सहयोग|सहकारी|परिचय|मिशन|माहिती|जानकारी/.test(text)) {
    return 'chat.replies.botAbout';
  }
  return 'chat.replies.botDefault';
};

export function ChatWidget({ isOpenExternal, onCloseExternal }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeChannel, setActiveChannel] = useState('worker'); // 'worker' | 'bot'
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(1);

  const { bookings, currentUser } = useAppState();
  const { t, currentLang, getServiceNameByRaw } = useLanguage();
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

  const localizedService = getServiceNameByRaw(activeBooking?.serviceName || 'Electrical Repair');

  // Messages store either a translation key (`textKey`) for seeded/assistant replies
  // or literal `text` for user-submitted input so language toggles update the helpdesk live.
  const [messages, setMessages] = useState([
    {
      id: 'm1',
      sender: 'worker',
      senderType: 'worker',
      textKey: 'chat.seed.m1',
      useServiceVar: true,
      time: '18:32',
      channel: 'worker',
    },
    {
      id: 'm2',
      sender: 'customer',
      senderType: 'customer',
      senderName: 'Krishna Patel',
      textKey: 'chat.seed.m2',
      time: '18:34',
      channel: 'worker',
    },
    {
      id: 'm3',
      sender: 'worker',
      senderType: 'worker',
      textKey: 'chat.seed.m3',
      time: '18:35',
      channel: 'worker',
    },
    {
      id: 'b1',
      sender: 'bot',
      senderType: 'bot',
      textKey: 'chat.seed.b1',
      time: '18:30',
      channel: 'bot',
    },
  ]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isOpen]);

  const handleSendMessage = (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const channel = activeChannel;
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newMsg = {
      id: `m-${Date.now()}`,
      sender: 'customer',
      senderType: 'customer',
      senderName: currentUser?.name || 'Citizen',
      text: text.trim(),
      time: timestamp,
      channel,
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText('');

    setIsTyping(true);
    setTimeout(() => {
      const replyKey = channel === 'worker'
        ? detectWorkerReplyKey(text)
        : detectBotReplyKey(text);

      setMessages((prev) => [
        ...prev,
        {
          id: `reply-${Date.now()}`,
          sender: channel === 'worker' ? 'worker' : 'bot',
          senderType: channel === 'worker' ? 'worker' : 'bot',
          textKey: replyKey,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          channel,
        },
      ]);
      setIsTyping(false);
    }, 900);
  };

  const quickWorker = t('chat.quickWorker');
  const quickBot = t('chat.quickBot');
  const QUICK_PROMPTS_WORKER = Array.isArray(quickWorker) ? quickWorker : [];
  const QUICK_PROMPTS_BOT = Array.isArray(quickBot) ? quickBot : [];

  const filteredMessages = messages.filter((m) => m.channel === activeChannel);

  const resolveSenderName = (msg) => {
    if (msg.senderType === 'worker') return assignedWorker.name;
    if (msg.senderType === 'bot') return t('chat.botSenderName');
    return msg.senderName || currentUser?.name || 'Citizen';
  };

  const resolveMessageText = (msg) => {
    if (msg.textKey) {
      return t(msg.textKey, msg.useServiceVar ? { service: localizedService } : undefined);
    }
    return msg.text;
  };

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
          title={t('chat.launcher')}
        >
          <div className="relative">
            <MessageSquare className="w-4 h-4 text-slate-200" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-emerald-500 text-white text-[9px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </div>
          <span>{t('chat.launcher')}</span>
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
                    {activeChannel === 'worker' ? assignedWorker.name : t('chat.botTitle')}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                </div>
                <p className="text-[10px] text-slate-400">
                  {activeChannel === 'worker' ? t('chat.workerRole') : `${t('chat.botRole')} · ${t('chat.langHint')}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setIsOpen(false);
                  if (onCloseExternal) onCloseExternal();
                }}
                aria-label="Close chat"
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
              {t('chat.tabWorker')}
            </button>
            <button
              onClick={() => setActiveChannel('bot')}
              className={`flex-1 py-2 text-center transition-colors border-b-2 ${
                activeChannel === 'bot'
                  ? 'border-slate-900 text-slate-900 bg-white font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {t('chat.tabBot')}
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
                    {resolveSenderName(msg)} • {msg.time}
                  </span>
                  <div
                    className={`max-w-[82%] px-3 py-2 rounded-lg leading-relaxed shadow-2xs ${
                      isMe
                        ? 'bg-slate-900 text-white rounded-br-none'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
                    }`}
                  >
                    {resolveMessageText(msg)}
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
                  {activeChannel === 'worker' ? t('chat.typingWorker', { name: assignedWorker.name }) : t('chat.typingBot')}
                </span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Query Chips & WhatsApp Escalation */}
          <div className="px-3 py-2 bg-white border-t border-slate-200/80 space-y-2">
            <div>
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                {t('chat.suggested')}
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

            <a
              href={buildWhatsAppUrl(
                buildBookingSupportWhatsAppMessage({
                  bookingId: activeBooking?.id,
                  serviceName: localizedService,
                  workerName: assignedWorker.name,
                  lang: currentLang,
                })
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
              <span>{t('sections.contact.whatsappChatBar')}</span>
            </a>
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
              placeholder={activeChannel === 'worker' ? t('chat.placeholderWorker', { name: assignedWorker.name }) : t('chat.placeholderBot')}
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-700"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              aria-label="Send message"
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

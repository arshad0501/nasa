import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  Home,
  MessageSquare,
  History,
  HelpCircle,
  Settings,
  Crown,
  Plus,
  Search,
  Paperclip,
  AudioLines,
  Navigation,
  Mic,
  MicOff,
  Upload,
  Beaker,
  Building2,
  GraduationCap,
  FileText,
  BarChart3,
  Menu,
  X,
  Brain,
  Lightbulb,
  TrendingUp,
  Moon,
  Sun,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import useHandleStreamResponse from "@/utils/useHandleStreamResponse";
import PublicationsView from "@/components/PublicationsView";
import AnalyticsView from "@/components/AnalyticsView";
import ChatHistoryView from "@/components/ChatHistoryView";

export default function HomePage() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [streamingMessage, setStreamingMessage] = useState("");
  const [activeNav, setActiveNav] = useState("Research Assistant");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mode, setMode] = useState("scientist");
  const [sessionId] = useState(
    () => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  );
  const [isRecording, setIsRecording] = useState(false);
  const [selectedSources, setSelectedSources] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const queryClient = useQueryClient();

  const characterCount = message.length;
  const maxCharacters = 10000;

  const navItems = [
    { icon: Brain, label: "Research Assistant", id: "research" },
    { icon: FileText, label: "Publications", id: "publications" },
    { icon: BarChart3, label: "Analytics", id: "analytics" },
    { icon: History, label: "Chat History", id: "history" },
  ];

  const modeOptions = [
    {
      id: "scientist",
      icon: Beaker,
      title: "Scientist Mode",
      description:
        "Detailed technical responses with precise scientific terminology",
      color: "from-[#219079] to-[#4DD0B1]",
    },
    {
      id: "manager",
      icon: Building2,
      title: "Manager Mode",
      description: "Concise, actionable summaries for decision-makers",
      color: "from-[#F47B20] to-[#FF8C42]",
    },
    {
      id: "student",
      icon: GraduationCap,
      title: "Student Mode",
      description: "Simple explanations with educational context",
      color: "from-[#7056E4] to-[#8B7AE6]",
    },
  ];

  const promptCards = [
    {
      icon: Beaker,
      title: "Microgravity Effects",
      description:
        "Explore how microgravity affects human physiology during spaceflight missions.",
      query: "How does microgravity affect bone density in astronauts?",
      iconColor: "linear-gradient(135deg, #219079 0%, #4DD0B1 100%)",
    },
    {
      icon: Brain,
      title: "Cardiovascular Health",
      description:
        "Understand cardiovascular changes and adaptations in space environments.",
      query:
        "What cardiovascular changes occur during long-duration spaceflight?",
      iconColor: "#F47B20",
    },
    {
      icon: Lightbulb,
      title: "Plant Biology",
      description:
        "Discover NASA's research on plant growth systems for space habitats.",
      query: "How do plants grow in space environments and Mars habitats?",
      iconColor: "#7056E4",
    },
    {
      icon: TrendingUp,
      title: "Research Trends",
      description:
        "Analyze publication trends and identify knowledge gaps in bioscience research.",
      query: "What are the current research trends in NASA bioscience?",
      iconColor: "linear-gradient(135deg, #5ABCA6 0%, #8BCB9C 100%)",
    },
  ];

  // Chat mutation
  const chatMutation = useMutation({
    mutationFn: async ({ message, mode }) => {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          sessionId,
          mode,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to send message");
      }

      return response.json();
    },
    onSuccess: (data) => {
      // Add assistant response to messages
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response,
          sources: data.sources,
          timestamp: new Date(),
        },
      ]);
      setSelectedSources(data.sources || []);
      setMessage("");
    },
    onError: (error) => {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I encountered an error. Please try again.",
          timestamp: new Date(),
        },
      ]);
    },
  });

  // Load chat history
  const { data: chatHistory } = useQuery({
    queryKey: ["chatHistory", sessionId],
    queryFn: async () => {
      const response = await fetch(`/api/chat/history?sessionId=${sessionId}`);
      if (!response.ok) throw new Error("Failed to fetch chat history");
      return response.json();
    },
    enabled: !!sessionId,
  });

  useEffect(() => {
    if (chatHistory?.messages) {
      const formattedMessages = chatHistory.messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
        sources: msg.sources,
        timestamp: new Date(msg.created_at),
      }));
      setMessages(formattedMessages);
    }
  }, [chatHistory]);

  const handleSendMessage = useCallback(
    async (msgToSend = message) => {
      if (!msgToSend.trim() || chatMutation.isLoading) return;

      // Add user message immediately
      setMessages((prev) => [
        ...prev,
        { role: "user", content: msgToSend, timestamp: new Date() },
      ]);

      // Send to API
      chatMutation.mutate({ message: msgToSend, mode });
    },
    [message, mode, chatMutation],
  );

  const handlePromptCard = useCallback(
    (query) => {
      handleSendMessage(query);
    },
    [handleSendMessage],
  );

  const handleVoiceRecording = useCallback(() => {
    if (isRecording) {
      setIsRecording(false);
      // Stop recording logic here
    } else {
      setIsRecording(true);
      // Start recording logic here
    }
  }, [isRecording]);

  const handleFileUpload = useCallback(() => {
    // File upload logic here
    console.log("File upload functionality coming soon");
  }, []);

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode(prev => !prev);
  }, []);

  // Apply dark mode to document
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  return (
    <div className="min-h-screen bg-white dark:bg-[#121212] font-inter">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white dark:bg-[#121212] border-b border-[#EDEDED] dark:border-[#333333] z-50 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="mr-3 p-1 hover:bg-[#F7F7F7] dark:hover:bg-[#262626] active:bg-[#F1F1F1] dark:active:bg-[#333333] rounded-2xl transition-colors"
            >
              <Menu size={24} className="text-[#1E1E1E] dark:text-white" />
            </button>
            <img
              src="https://www.create.xyz/images/logoipsum/365"
              alt="NASA Research Logo"
              className="w-6 h-6 mr-2"
            />
            <span className="text-lg font-medium text-[#1E1E1E] dark:text-white">
              NASA
            </span>
            <span className="text-lg font-medium text-[#219079] dark:text-[#4DD0B1] ml-1">
              Research AI
            </span>
          </div>
          <button
            onClick={toggleDarkMode}
            className="p-2 hover:bg-[#F7F7F7] dark:hover:bg-[#262626] active:bg-[#F1F1F1] dark:active:bg-[#333333] rounded-2xl transition-colors"
          >
            {isDarkMode ? (
              <Sun size={20} className="text-[#1E1E1E] dark:text-white" />
            ) : (
              <Moon size={20} className="text-[#1E1E1E] dark:text-white" />
            )}
          </button>
        </div>
      </div>

      {/* Desktop Header with Theme Toggle */}
      <div className="hidden lg:block fixed top-0 right-0 z-50 p-6">
        <button
          onClick={toggleDarkMode}
          className="p-3 hover:bg-[#F7F7F7] dark:hover:bg-[#262626] active:bg-[#F1F1F1] dark:active:bg-[#333333] rounded-2xl transition-colors shadow-lg"
        >
          {isDarkMode ? (
            <Sun size={24} className="text-[#1E1E1E] dark:text-white" />
          ) : (
            <Moon size={24} className="text-[#1E1E1E] dark:text-white" />
          )}
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed left-0 top-0 h-full bg-white dark:bg-[#121212] border-r border-[#EDEDED] dark:border-[#333333] transition-all duration-300 z-50 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 w-80`}
      >
        <div className="p-6 pt-8 h-full flex flex-col">
          {/* Mobile Close Button */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden absolute top-4 right-4 p-1 hover:bg-[#F7F7F7] dark:hover:bg-[#262626] active:bg-[#F1F1F1] dark:active:bg-[#333333] rounded-2xl transition-colors"
          >
            <X size={20} className="text-[#70757F] dark:text-[#A8ADB4]" />
          </button>

          {/* Brand */}
          <div className="flex items-center mb-8">
            <img
              src="https://www.create.xyz/images/logoipsum/365"
              alt="NASA Research Logo"
              className="w-6 h-6 mr-3"
            />
            <div>
              <span className="text-lg font-medium text-[#1E1E1E] dark:text-white">
                NASA Research
              </span>
              <span className="text-lg font-medium text-[#219079] dark:text-[#4DD0B1] ml-1">
                AI
              </span>
            </div>
          </div>

          {/* Mode Selection */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-[#70757F] dark:text-[#A8ADB4] mb-3 uppercase tracking-wide">
              Response Mode
            </h3>
            <div className="space-y-2">
              {modeOptions.map((option) => {
                const Icon = option.icon;
                const isActive = mode === option.id;
                return (
                  <button
                    key={option.id}
                    onClick={() => setMode(option.id)}
                    className={`w-full flex items-start p-3 rounded-2xl text-left transition-all duration-200 ${
                      isActive
                        ? "bg-gradient-to-r " + option.color + " text-white"
                        : "text-[#70757F] dark:text-[#A8ADB4] hover:bg-[#F7F7F7] dark:hover:bg-[#1E1E1E] active:bg-[#F1F1F1] dark:active:bg-[#262626]"
                    }`}
                  >
                    <Icon
                      size={16}
                      className={`mr-3 mt-0.5 ${isActive ? "text-white" : "text-[#A8ADB4] dark:text-[#70757F]"}`}
                    />
                    <div className="flex-1">
                      <div
                        className={`text-sm font-medium ${isActive ? "text-white" : "text-[#1E1E1E] dark:text-white"}`}
                      >
                        {option.title}
                      </div>
                      <div
                        className={`text-xs mt-1 ${isActive ? "text-white/80" : "text-[#70757F] dark:text-[#A8ADB4]"}`}
                      >
                        {option.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-2 flex-1">
            <h3 className="text-sm font-semibold text-[#70757F] dark:text-[#A8ADB4] mb-3 uppercase tracking-wide">
              Navigation
            </h3>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.label;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveNav(item.label);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center px-4 py-3 rounded-2xl text-left transition-all duration-200 ${
                    isActive
                      ? "bg-[#F1F1F1] dark:bg-[#262626] text-[#1E1E1E] dark:text-white font-bold"
                      : "text-[#70757F] dark:text-[#A8ADB4] hover:bg-[#F7F7F7] dark:hover:bg-[#1E1E1E] active:bg-[#F1F1F1] dark:active:bg-[#262626]"
                  }`}
                >
                  <Icon
                    size={18}
                    className={`mr-3 ${isActive ? "text-[#1E1E1E] dark:text-white" : "text-[#A8ADB4] dark:text-[#70757F]"}`}
                  />
                  <span className="text-sm">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Sources Panel */}
          {selectedSources.length > 0 && (
            <div className="mt-6 p-4 bg-[#F7F7F7] dark:bg-[#1E1E1E] rounded-2xl">
              <h3 className="text-sm font-semibold text-[#1E1E1E] dark:text-white mb-3">
                Referenced Sources
              </h3>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {selectedSources.map((source, index) => (
                  <div key={index} className="text-xs">
                    <div className="font-medium text-[#219079] dark:text-[#4DD0B1]">
                      NASA-{source.nasa_id}
                    </div>
                    <div className="text-[#70757F] dark:text-[#A8ADB4] line-clamp-2">
                      {source.title}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom section */}
          <div className="space-y-2 pt-6 border-t border-[#EDEDED] dark:border-[#333333]">
            <button className="w-full flex items-center px-4 py-3 text-[#70757F] dark:text-[#A8ADB4] hover:bg-[#F7F7F7] dark:hover:bg-[#1E1E1E] active:bg-[#F1F1F1] dark:active:bg-[#262626] rounded-2xl transition-colors">
              <Settings
                size={18}
                className="mr-3 text-[#A8ADB4] dark:text-[#70757F]"
              />
              <span className="text-sm">Settings</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:ml-80 pt-20 lg:pt-0">
        <div className="px-6 py-6 lg:px-12 lg:py-12 min-h-screen flex flex-col">
          {activeNav === "Research Assistant" ? (
            <>
              {/* Top New Chat Button */}
              <div className="flex justify-end mb-8">
                <button
                  onClick={() => {
                    setMessages([]);
                    setSelectedSources([]);
                    setMessage("");
                  }}
                  className="bg-gradient-to-r from-[#219079] to-[#9BC56E] dark:from-[#4DD0B1] dark:to-[#B5D16A] text-white px-8 py-4 rounded-3xl font-semibold text-sm flex items-center hover:from-[#1E8169] hover:to-[#8AB05E] dark:hover:from-[#3BC4A3] dark:hover:to-[#A8C75C] active:from-[#1A7359] active:to-[#7A9F54] dark:active:from-[#32B896] dark:active:to-[#9BBD52] transition-all duration-200"
                >
                  <Plus size={16} className="mr-2" />
                  New Research Session
                </button>
              </div>

              {/* Chat Messages */}
              {messages.length > 0 && (
                <div className="mb-8">
                  <div className="space-y-6">
                    {messages.map((msg, index) => (
                      <div
                        key={index}
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-3xl ${msg.role === "user" ? "bg-gradient-to-r from-[#219079] to-[#9BC56E] text-white" : "bg-white dark:bg-[#1E1E1E] border border-[#E2E2E2] dark:border-[#333333]"} rounded-3xl p-6 shadow-sm`}
                        >
                          <div className="whitespace-pre-wrap">
                            {msg.content}
                          </div>
                          {msg.sources && msg.sources.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-white/20 dark:border-[#333333]">
                              <div className="text-sm font-medium mb-2 text-[#70757F] dark:text-[#A8ADB4]">
                                Sources:
                              </div>
                              <div className="space-y-1">
                                {msg.sources.map((source, i) => (
                                  <div
                                    key={i}
                                    className="text-xs text-[#219079] dark:text-[#4DD0B1]"
                                  >
                                    NASA-{source.nasa_id}: {source.title}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          <div className="text-xs text-[#70757F] dark:text-[#A8ADB4] mt-2">
                            {msg.timestamp?.toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Header */}
              {messages.length === 0 && (
                <>
                  <div className="flex flex-col mb-8">
                    <div className="mb-4 lg:mb-0">
                      <p className="text-base lg:text-lg text-[#70757F] dark:text-[#A8ADB4] mb-2">
                        Welcome to NASA Bioscience Research AI
                      </p>
                      <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-[#1E1E1E] dark:text-white leading-tight">
                        Ask me about NASA bioscience research—I'm here to help!
                      </h1>
                      <p className="text-lg text-[#70757F] dark:text-[#A8ADB4] mt-4">
                        Access insights from 608+ NASA bioscience publications.
                        Get answers tailored to your role: detailed for
                        scientists, actionable for managers, or educational for
                        students.
                      </p>
                    </div>
                  </div>

                  {/* Explore by ready prompt */}
                  <div className="mb-16">
                    <h2 className="text-xl sm:text-2xl font-bold text-[#1E1E1E] dark:text-white mb-8">
                      Explore research topics
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {promptCards.map((card, index) => {
                        const Icon = card.icon;
                        return (
                          <button
                            key={index}
                            onClick={() => handlePromptCard(card.query)}
                            className="bg-white dark:bg-[#1E1E1E] border border-[#F0F0F0] dark:border-[#333333] rounded-3xl p-6 hover:border-[#D6D6D6] dark:hover:border-[#404040] hover:shadow-md dark:hover:shadow-none dark:hover:bg-[#262626] active:border-[#BEBEBE] dark:active:border-[#505050] active:shadow-sm dark:active:shadow-none transition-all duration-200 cursor-pointer group text-left"
                          >
                            <div className="mb-6">
                              <div
                                className="w-10 h-10 rounded-2xl flex items-center justify-center"
                                style={{
                                  background: card.iconColor.includes(
                                    "gradient",
                                  )
                                    ? card.iconColor
                                    : card.iconColor,
                                }}
                              >
                                <Icon size={20} className="text-white" />
                              </div>
                            </div>
                            <h3 className="text-base sm:text-lg font-bold text-[#1E1E1E] dark:text-white mb-3">
                              {card.title}
                            </h3>
                            <p className="text-sm text-[#6B6E73] dark:text-[#A8ADB4] leading-relaxed">
                              {card.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* Chat Composer */}
              <div className="bg-white dark:bg-[#1E1E1E] border border-[#E2E2E2] dark:border-[#333333] rounded-3xl p-6 shadow-sm dark:shadow-none sticky bottom-6">
                <div className="relative">
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="Ask about NASA bioscience research..."
                    className="w-full min-h-[80px] sm:min-h-[120px] text-lg sm:text-xl resize-none border-none outline-none placeholder-[#B4B4B4] dark:placeholder-[#70757F] font-inter bg-transparent text-[#1E1E1E] dark:text-white"
                    style={{ lineHeight: "1.4" }}
                  />
                  <div className="text-xs text-[#70757F] dark:text-[#A8ADB4] text-right mb-4">
                    {characterCount.toLocaleString()}/
                    {maxCharacters.toLocaleString()}
                  </div>
                </div>

                <div className="h-px bg-[#EDEDED] dark:bg-[#333333] mb-4"></div>

                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 lg:gap-6">
                    <div className="flex items-center space-x-2 px-4 py-3 bg-[#F5F5F5] dark:bg-[#262626] border border-[#DADADA] dark:border-[#404040] rounded-2xl">
                      <div className="relative">
                        <Brain
                          size={16}
                          className="text-[#219079] dark:text-[#4DD0B1]"
                        />
                        <Search
                          size={12}
                          className="absolute -top-1 -right-1 text-[#219079] dark:text-[#4DD0B1]"
                        />
                      </div>
                      <span className="text-xs sm:text-sm font-medium text-[#414141] dark:text-[#D1D1D1]">
                        {modeOptions.find((m) => m.id === mode)?.title ||
                          "Research Mode"}
                      </span>
                    </div>

                    <button
                      onClick={handleFileUpload}
                      className="flex items-center space-x-1 sm:space-x-2 text-[#414141] dark:text-[#D1D1D1] hover:bg-[#F7F7F7] dark:hover:bg-[#262626] active:bg-[#F1F1F1] dark:active:bg-[#333333] px-3 py-3 rounded-2xl transition-colors"
                    >
                      <Paperclip
                        size={16}
                        className="text-[#838794] dark:text-[#A8ADB4]"
                      />
                      <span className="text-xs sm:text-sm hidden sm:inline">
                        Upload PDF
                      </span>
                    </button>

                    <button
                      onClick={handleVoiceRecording}
                      className={`flex items-center space-x-1 sm:space-x-2 hover:bg-[#F7F7F7] dark:hover:bg-[#262626] active:bg-[#F1F1F1] dark:active:bg-[#333333] px-3 py-3 rounded-2xl transition-colors ${
                        isRecording
                          ? "text-red-500 bg-red-50 dark:bg-red-900/20"
                          : "text-[#414141] dark:text-[#D1D1D1]"
                      }`}
                    >
                      {isRecording ? (
                        <MicOff size={16} className="text-red-500" />
                      ) : (
                        <Mic
                          size={16}
                          className="text-[#838794] dark:text-[#A8ADB4]"
                        />
                      )}
                      <span className="text-xs sm:text-sm hidden sm:inline">
                        {isRecording ? "Stop" : "Voice"}
                      </span>
                    </button>
                  </div>

                  <button
                    onClick={() => handleSendMessage()}
                    disabled={!message.trim() || chatMutation.isLoading}
                    className="w-12 h-12 bg-gradient-to-r from-[#219079] to-[#9BC56E] dark:from-[#4DD0B1] dark:to-[#B5D16A] rounded-3xl flex items-center justify-center text-white shadow-lg hover:shadow-xl dark:shadow-none dark:hover:shadow-lg dark:hover:shadow-[#4DD0B1]/20 active:from-[#1A7359] active:to-[#7A9F54] dark:active:from-[#32B896] dark:active:to-[#9BBD52] transition-all duration-200 disabled:opacity-50 flex-shrink-0"
                  >
                    <Navigation size={20} />
                  </button>
                </div>
              </div>
            </>
          ) : activeNav === "Publications" ? (
            <PublicationsView />
          ) : activeNav === "Analytics" ? (
            <AnalyticsView />
          ) : activeNav === "Chat History" ? (
            <ChatHistoryView />
          ) : activeNav === "Help & Support" ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <div className="max-w-2xl mx-auto">
                <div className="mb-8">
                  <HelpCircle size={64} className="mx-auto text-[#219079] dark:text-[#4DD0B1] mb-4" />
                  <h1 className="text-3xl font-bold text-[#1E1E1E] dark:text-white mb-4">
                    Help & Support
                  </h1>
                  <p className="text-lg text-[#70757F] dark:text-[#A8ADB4] mb-8">
                    Need assistance? We're here to help you get the most out of NASA Research AI.
                  </p>
                </div>
                
                <div className="bg-white dark:bg-[#1E1E1E] border border-[#E2E2E2] dark:border-[#333333] rounded-3xl p-8 shadow-sm">
                  <h2 className="text-xl font-semibold text-[#1E1E1E] dark:text-white mb-6">
                    Contact Support
                  </h2>
                  <div className="space-y-4">
                    <div className="flex items-center justify-center space-x-4">
                      <div className="bg-[#F7F7F7] dark:bg-[#262626] rounded-2xl p-4">
                        <span className="text-2xl">📞</span>
                      </div>
                      <div className="text-left">
                        <p className="text-sm text-[#70757F] dark:text-[#A8ADB4]">Phone Support</p>
                        <p className="text-lg font-semibold text-[#1E1E1E] dark:text-white">984562536</p>
                      </div>
                    </div>
                    <div className="text-sm text-[#70757F] dark:text-[#A8ADB4]">
                      Available 24/7 for technical assistance and questions
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
          
          {/* Help & Support Button - Fixed at bottom */}
          <div className="mt-auto pt-8">
            <button 
              onClick={() => setActiveNav("Help & Support")}
              className="w-full flex items-center justify-center px-6 py-4 bg-[#F7F7F7] dark:bg-[#1E1E1E] hover:bg-[#F1F1F1] dark:hover:bg-[#262626] active:bg-[#EBEBEB] dark:active:bg-[#333333] rounded-2xl transition-colors border border-[#E2E2E2] dark:border-[#333333]"
            >
              <HelpCircle size={20} className="mr-3 text-[#219079] dark:text-[#4DD0B1]" />
              <span className="text-sm font-medium text-[#1E1E1E] dark:text-white">Help & Support</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

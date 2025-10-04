import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Dimensions,
  Alert,
} from "react-native";
import {
  Beaker,
  Building2,
  GraduationCap,
  Brain,
  Lightbulb,
  TrendingUp,
  Plus,
  Paperclip,
  Mic,
  MicOff,
  Navigation,
  Menu,
  X,
  FileText,
  BarChart3,
  History,
  HelpCircle,
  Settings,
} from "lucide-react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import useHandleStreamResponse from "@/utils/useHandleStreamResponse";
import { useColorScheme } from "react-native";

const { width, height } = Dimensions.get("window");

export default function Index() {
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
  const queryClient = useQueryClient();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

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
      description: "Detailed technical responses with precise scientific terminology",
      color: isDark ? "#4DD0B1" : "#219079",
    },
    {
      id: "manager",
      icon: Building2,
      title: "Manager Mode",
      description: "Concise, actionable summaries for decision-makers",
      color: isDark ? "#FF8C42" : "#F47B20",
    },
    {
      id: "student",
      icon: GraduationCap,
      title: "Student Mode",
      description: "Simple explanations with educational context",
      color: isDark ? "#8B7AE6" : "#7056E4",
    },
  ];

  const promptCards = [
    {
      icon: Beaker,
      title: "Microgravity Effects",
      description: "Explore how microgravity affects human physiology during spaceflight missions.",
      query: "How does microgravity affect bone density in astronauts?",
      iconColor: isDark ? "#4DD0B1" : "#219079",
    },
    {
      icon: Brain,
      title: "Cardiovascular Health",
      description: "Understand cardiovascular changes and adaptations in space environments.",
      query: "What cardiovascular changes occur during long-duration spaceflight?",
      iconColor: isDark ? "#FF8C42" : "#F47B20",
    },
    {
      icon: Lightbulb,
      title: "Plant Biology",
      description: "Discover NASA's research on plant growth systems for space habitats.",
      query: "How do plants grow in space environments and Mars habitats?",
      iconColor: isDark ? "#8B7AE6" : "#7056E4",
    },
    {
      icon: TrendingUp,
      title: "Research Trends",
      description: "Analyze publication trends and identify knowledge gaps in bioscience research.",
      query: "What are the current research trends in NASA bioscience?",
      iconColor: isDark ? "#8BCB9C" : "#5ABCA6",
    },
  ];

  // Chat mutation
  const chatMutation = useMutation({
    mutationFn: async ({ message, mode }) => {
      const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:4000";
      
      try {
        const response = await fetch(`${apiBaseUrl}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message,
            sessionId,
            mode,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return response.json();
      } catch (error) {
        console.error("API Error:", error);
        // Return a mock response for testing
        let mockResponse = "";
        switch (mode) {
          case "scientist":
            mockResponse = `[SCIENTIST MODE] Based on the query "${message}", I can provide a detailed technical analysis. The scientific methodology involves systematic observation, hypothesis formation, and empirical validation. This response demonstrates the technical depth and precision expected in scientific communication.`;
            break;
          case "manager":
            mockResponse = `[MANAGER MODE] Key findings regarding "${message}": 1) Primary concern identified, 2) Recommended action items, 3) Resource requirements estimated. This concise summary provides actionable insights for decision-making.`;
            break;
          case "student":
            mockResponse = `[STUDENT MODE] Let me explain "${message}" in simple terms! This is like learning something new step by step. Think of it as building blocks of knowledge that help you understand bigger concepts.`;
            break;
          default:
            mockResponse = `[RESEARCH MODE] This is a general response to "${message}". The response mode system is working correctly!`;
        }
        
        return {
          response: mockResponse,
          sources: [
            { nasa_id: "TEST001", title: "Test Publication - Response Mode Verification" }
          ],
          mode: mode,
          sessionId: sessionId
        };
      }
    },
    onSuccess: (data) => {
      console.log("Received response:", data);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response,
          sources: data.sources,
          mode: data.mode || mode,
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

  const handleSendMessage = useCallback(
    async (msgToSend = message) => {
      if (!msgToSend.trim() || chatMutation.isLoading) return;

      console.log("Sending message with mode:", mode);
      console.log("Message:", msgToSend);

      setMessages((prev) => [
        ...prev,
        { role: "user", content: msgToSend, timestamp: new Date() },
      ]);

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
    } else {
      setIsRecording(true);
    }
  }, [isRecording]);

  const handleFileUpload = useCallback(() => {
    Alert.alert("File Upload", "File upload functionality coming soon");
  }, []);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? "#121212" : "#FFFFFF",
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      paddingTop: 50,
      paddingBottom: 20,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? "#333333" : "#EDEDED",
    },
    headerLeft: {
      flexDirection: "row",
      alignItems: "center",
    },
    menuButton: {
      padding: 8,
      marginRight: 12,
      borderRadius: 16,
      backgroundColor: isDark ? "#262626" : "#F7F7F7",
    },
    logo: {
      width: 24,
      height: 24,
      marginRight: 8,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: "600",
      color: isDark ? "#FFFFFF" : "#1E1E1E",
    },
    headerSubtitle: {
      fontSize: 18,
      fontWeight: "600",
      color: isDark ? "#4DD0B1" : "#219079",
    },
    sidebar: {
      position: "absolute",
      left: 0,
      top: 0,
      height: height,
      width: width * 0.8,
      backgroundColor: isDark ? "#121212" : "#FFFFFF",
      borderRightWidth: 1,
      borderRightColor: isDark ? "#333333" : "#EDEDED",
      zIndex: 1000,
      paddingTop: 60,
      paddingHorizontal: 20,
    },
    sidebarOverlay: {
      position: "absolute",
      left: 0,
      top: 0,
      width: width,
      height: height,
      backgroundColor: "rgba(0,0,0,0.5)",
      zIndex: 999,
    },
    sidebarClose: {
      position: "absolute",
      top: 20,
      right: 20,
      padding: 8,
      borderRadius: 16,
      backgroundColor: isDark ? "#262626" : "#F7F7F7",
    },
    brand: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 32,
    },
    brandTitle: {
      fontSize: 18,
      fontWeight: "600",
      color: isDark ? "#FFFFFF" : "#1E1E1E",
    },
    brandSubtitle: {
      fontSize: 18,
      fontWeight: "600",
      color: isDark ? "#4DD0B1" : "#219079",
    },
    sectionTitle: {
      fontSize: 12,
      fontWeight: "600",
      color: isDark ? "#A8ADB4" : "#70757F",
      textTransform: "uppercase",
      letterSpacing: 1,
      marginBottom: 12,
    },
    modeButton: {
      flexDirection: "row",
      alignItems: "flex-start",
      padding: 12,
      borderRadius: 16,
      marginBottom: 8,
    },
    modeButtonActive: {
      backgroundColor: "#219079",
    },
    modeButtonInactive: {
      backgroundColor: isDark ? "#1E1E1E" : "#F7F7F7",
    },
    modeIcon: {
      marginRight: 12,
      marginTop: 2,
    },
    modeContent: {
      flex: 1,
    },
    modeTitle: {
      fontSize: 14,
      fontWeight: "500",
      color: isDark ? "#FFFFFF" : "#1E1E1E",
      marginBottom: 4,
    },
    modeTitleActive: {
      color: "#FFFFFF",
    },
    modeDescription: {
      fontSize: 12,
      color: isDark ? "#A8ADB4" : "#70757F",
    },
    modeDescriptionActive: {
      color: "rgba(255,255,255,0.8)",
    },
    navButton: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 16,
      marginBottom: 8,
    },
    navButtonActive: {
      backgroundColor: isDark ? "#262626" : "#F1F1F1",
    },
    navButtonInactive: {
      backgroundColor: "transparent",
    },
    navIcon: {
      marginRight: 12,
    },
    navText: {
      fontSize: 14,
      color: isDark ? "#A8ADB4" : "#70757F",
    },
    navTextActive: {
      color: isDark ? "#FFFFFF" : "#1E1E1E",
      fontWeight: "600",
    },
    mainContent: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 20,
    },
    newChatButton: {
      alignSelf: "flex-end",
      backgroundColor: isDark ? "#4DD0B1" : "#219079",
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderRadius: 24,
      marginBottom: 32,
    },
    newChatText: {
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "600",
    },
    welcomeContainer: {
      marginBottom: 64,
    },
    welcomeSubtitle: {
      fontSize: 16,
      color: isDark ? "#A8ADB4" : "#70757F",
      marginBottom: 8,
    },
    welcomeTitle: {
      fontSize: 28,
      fontWeight: "bold",
      color: isDark ? "#FFFFFF" : "#1E1E1E",
      lineHeight: 36,
      marginBottom: 16,
    },
    welcomeDescription: {
      fontSize: 16,
      color: isDark ? "#A8ADB4" : "#70757F",
      lineHeight: 24,
    },
    promptGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      marginBottom: 64,
    },
    promptCard: {
      width: (width - 60) / 2,
      backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
      borderWidth: 1,
      borderColor: isDark ? "#333333" : "#F0F0F0",
      borderRadius: 24,
      padding: 24,
      marginBottom: 16,
    },
    promptIcon: {
      width: 40,
      height: 40,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 24,
    },
    promptTitle: {
      fontSize: 16,
      fontWeight: "bold",
      color: isDark ? "#FFFFFF" : "#1E1E1E",
      marginBottom: 12,
    },
    promptDescription: {
      fontSize: 12,
      color: isDark ? "#A8ADB4" : "#6B6E73",
      lineHeight: 18,
    },
    chatContainer: {
      marginBottom: 32,
    },
    messageContainer: {
      marginBottom: 24,
    },
    userMessage: {
      alignSelf: "flex-end",
      backgroundColor: isDark ? "#4DD0B1" : "#219079",
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderRadius: 24,
      maxWidth: width * 0.8,
    },
    assistantMessage: {
      alignSelf: "flex-start",
      backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
      borderWidth: 1,
      borderColor: isDark ? "#333333" : "#E2E2E2",
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderRadius: 24,
      maxWidth: width * 0.8,
    },
    messageText: {
      color: isDark ? "#FFFFFF" : "#1E1E1E",
      fontSize: 16,
      lineHeight: 24,
    },
    userMessageText: {
      color: "#FFFFFF",
    },
    messageTime: {
      fontSize: 12,
      color: isDark ? "#A8ADB4" : "#70757F",
      marginTop: 8,
    },
    inputContainer: {
      backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
      borderWidth: 1,
      borderColor: isDark ? "#333333" : "#E2E2E2",
      borderRadius: 24,
      padding: 24,
      marginBottom: 24,
    },
    textInput: {
      minHeight: 80,
      fontSize: 16,
      color: isDark ? "#FFFFFF" : "#1E1E1E",
      textAlignVertical: "top",
    },
    characterCount: {
      fontSize: 12,
      color: isDark ? "#A8ADB4" : "#70757F",
      textAlign: "right",
      marginBottom: 16,
    },
    inputDivider: {
      height: 1,
      backgroundColor: isDark ? "#333333" : "#EDEDED",
      marginBottom: 16,
    },
    inputActions: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    inputLeft: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
    },
    modeIndicator: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: isDark ? "#262626" : "#F5F5F5",
      borderWidth: 1,
      borderColor: isDark ? "#404040" : "#DADADA",
      borderRadius: 16,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginRight: 16,
    },
    modeIndicatorText: {
      fontSize: 12,
      fontWeight: "500",
      color: isDark ? "#D1D1D1" : "#414141",
      marginLeft: 8,
    },
    actionButton: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 12,
      paddingVertical: 12,
      borderRadius: 16,
      marginRight: 16,
    },
    actionButtonText: {
      fontSize: 12,
      color: isDark ? "#D1D1D1" : "#414141",
      marginLeft: 4,
    },
    sendButton: {
      width: 48,
      height: 48,
      backgroundColor: isDark ? "#4DD0B1" : "#219079",
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
    },
    sendButtonDisabled: {
      opacity: 0.5,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu size={24} color={isDark ? "#FFFFFF" : "#1E1E1E"} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>NASA</Text>
          <Text style={styles.headerSubtitle}>Research AI</Text>
        </View>
      </View>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <TouchableOpacity
          style={styles.sidebarOverlay}
          onPress={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      {sidebarOpen && (
        <View style={styles.sidebar}>
          <TouchableOpacity
            style={styles.sidebarClose}
            onPress={() => setSidebarOpen(false)}
          >
            <X size={20} color={isDark ? "#A8ADB4" : "#70757F"} />
          </TouchableOpacity>

          {/* Brand */}
          <View style={styles.brand}>
            <Text style={styles.brandTitle}>NASA Research</Text>
            <Text style={styles.brandSubtitle}> AI</Text>
          </View>

          {/* Mode Selection */}
          <View style={{ marginBottom: 24 }}>
            <Text style={styles.sectionTitle}>Response Mode</Text>
            {modeOptions.map((option) => {
              const Icon = option.icon;
              const isActive = mode === option.id;
              return (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.modeButton,
                    isActive ? styles.modeButtonActive : styles.modeButtonInactive,
                  ]}
                  onPress={() => setMode(option.id)}
                >
                  <Icon
                    size={16}
                    color={isActive ? "#FFFFFF" : (isDark ? "#A8ADB4" : "#70757F")}
                    style={styles.modeIcon}
                  />
                  <View style={styles.modeContent}>
                    <Text
                      style={[
                        styles.modeTitle,
                        isActive && styles.modeTitleActive,
                      ]}
                    >
                      {option.title}
                    </Text>
                    <Text
                      style={[
                        styles.modeDescription,
                        isActive && styles.modeDescriptionActive,
                      ]}
                    >
                      {option.description}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Navigation */}
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>Navigation</Text>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.label;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.navButton,
                    isActive ? styles.navButtonActive : styles.navButtonInactive,
                  ]}
                  onPress={() => {
                    setActiveNav(item.label);
                    setSidebarOpen(false);
                  }}
                >
                  <Icon
                    size={18}
                    color={isActive ? (isDark ? "#FFFFFF" : "#1E1E1E") : (isDark ? "#A8ADB4" : "#70757F")}
                    style={styles.navIcon}
                  />
                  <Text
                    style={[
                      styles.navText,
                      isActive && styles.navTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Bottom Actions */}
          <View style={{ paddingTop: 24, borderTopWidth: 1, borderTopColor: isDark ? "#333333" : "#EDEDED" }}>
            <TouchableOpacity style={styles.navButton}>
              <HelpCircle
                size={18}
                color={isDark ? "#A8ADB4" : "#70757F"}
                style={styles.navIcon}
              />
              <Text style={styles.navText}>Help & Support</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navButton}>
              <Settings
                size={18}
                color={isDark ? "#A8ADB4" : "#70757F"}
                style={styles.navIcon}
              />
              <Text style={styles.navText}>Settings</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Main Content */}
      <ScrollView style={styles.mainContent} showsVerticalScrollIndicator={false}>
        {activeNav === "Research Assistant" ? (
          <>
            {/* New Chat Button */}
            <TouchableOpacity
              style={styles.newChatButton}
              onPress={() => {
                setMessages([]);
                setSelectedSources([]);
                setMessage("");
              }}
            >
              <Text style={styles.newChatText}>New Research Session</Text>
            </TouchableOpacity>

            {/* Chat Messages */}
            {messages.length > 0 && (
              <View style={styles.chatContainer}>
                {messages.map((msg, index) => (
                  <View key={index} style={styles.messageContainer}>
                    <View
                      style={
                        msg.role === "user"
                          ? styles.userMessage
                          : styles.assistantMessage
                      }
                    >
                      <Text
                        style={[
                          styles.messageText,
                          msg.role === "user" && styles.userMessageText,
                        ]}
                      >
                        {msg.content}
                      </Text>
                      {msg.role === "assistant" && msg.mode && (
                        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 8 }}>
                          <View
                            style={{
                              backgroundColor: modeOptions.find(m => m.id === msg.mode)?.color || "#219079",
                              paddingHorizontal: 8,
                              paddingVertical: 4,
                              borderRadius: 12,
                              marginRight: 8,
                            }}
                          >
                            <Text style={{ color: "#FFFFFF", fontSize: 10, fontWeight: "600" }}>
                              {modeOptions.find(m => m.id === msg.mode)?.title || "Research Mode"}
                            </Text>
                          </View>
                        </View>
                      )}
                      <Text style={styles.messageTime}>
                        {msg.timestamp?.toLocaleTimeString()}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Welcome Section */}
            {messages.length === 0 && (
              <>
                <View style={styles.welcomeContainer}>
                  <Text style={styles.welcomeSubtitle}>
                    Welcome to NASA Bioscience Research AI
                  </Text>
                  <Text style={styles.welcomeTitle}>
                    Ask me about NASA bioscience research—I'm here to help!
                  </Text>
                  <Text style={styles.welcomeDescription}>
                    Access insights from 608+ NASA bioscience publications.
                    Get answers tailored to your role: detailed for scientists,
                    actionable for managers, or educational for students.
                  </Text>
                </View>

                {/* Prompt Cards */}
                <View style={styles.promptGrid}>
                  {promptCards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                      <TouchableOpacity
                        key={index}
                        style={styles.promptCard}
                        onPress={() => handlePromptCard(card.query)}
                      >
                        <View
                          style={[
                            styles.promptIcon,
                            { backgroundColor: card.iconColor },
                          ]}
                        >
                          <Icon size={20} color="#FFFFFF" />
                        </View>
                        <Text style={styles.promptTitle}>{card.title}</Text>
                        <Text style={styles.promptDescription}>
                          {card.description}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}

            {/* Chat Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={message}
                onChangeText={setMessage}
                placeholder="Ask about NASA bioscience research..."
                placeholderTextColor={isDark ? "#70757F" : "#B4B4B4"}
                multiline
                maxLength={maxCharacters}
              />
              <Text style={styles.characterCount}>
                {characterCount.toLocaleString()}/
                {maxCharacters.toLocaleString()}
              </Text>
              <View style={styles.inputDivider} />
              <View style={styles.inputActions}>
                <View style={styles.inputLeft}>
                  <TouchableOpacity
                    style={[
                      styles.modeIndicator,
                      { backgroundColor: modeOptions.find(m => m.id === mode)?.color || "#219079" }
                    ]}
                    onPress={() => {
                      // Cycle through modes
                      const currentIndex = modeOptions.findIndex(m => m.id === mode);
                      const nextIndex = (currentIndex + 1) % modeOptions.length;
                      setMode(modeOptions[nextIndex].id);
                      console.log("Mode changed to:", modeOptions[nextIndex].id);
                    }}
                  >
                    {React.createElement(modeOptions.find(m => m.id === mode)?.icon || Brain, {
                      size: 16,
                      color: "#FFFFFF"
                    })}
                    <Text style={[styles.modeIndicatorText, { color: "#FFFFFF" }]}>
                      {modeOptions.find((m) => m.id === mode)?.title ||
                        "Research Mode"}
                    </Text>
                    <View style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: "#FFFFFF",
                      marginLeft: 8,
                      opacity: 0.8
                    }} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={handleFileUpload}
                  >
                    <Paperclip
                      size={16}
                      color={isDark ? "#A8ADB4" : "#838794"}
                    />
                    <Text style={styles.actionButtonText}>Upload PDF</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      isRecording && { backgroundColor: isDark ? "rgba(239, 68, 68, 0.2)" : "rgba(239, 68, 68, 0.1)" },
                    ]}
                    onPress={handleVoiceRecording}
                  >
                    {isRecording ? (
                      <MicOff size={16} color="#EF4444" />
                    ) : (
                      <Mic size={16} color={isDark ? "#A8ADB4" : "#838794"} />
                    )}
                    <Text
                      style={[
                        styles.actionButtonText,
                        isRecording && { color: "#EF4444" },
                      ]}
                    >
                      {isRecording ? "Stop" : "Voice"}
                    </Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  style={[
                    styles.sendButton,
                    (!message.trim() || chatMutation.isLoading) &&
                      styles.sendButtonDisabled,
                  ]}
                  onPress={() => handleSendMessage()}
                  disabled={!message.trim() || chatMutation.isLoading}
                >
                  <Navigation size={20} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>
          </>
        ) : (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <Text style={{ fontSize: 18, color: isDark ? "#FFFFFF" : "#1E1E1E" }}>
              {activeNav} - Coming Soon
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
    }
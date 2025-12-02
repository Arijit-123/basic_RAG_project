"use client";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function SearchChatInterface() {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;

    const userMsg = query;
    

    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setQuery("");
    setIsLoading(true);

    try {

      const res = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          query: userMsg 
        }),
      });

    
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Server error (${res.status}): ${errorText}`);
      }

  
      const data = await res.json();
      
     
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer },
      ]);
      
    } catch (err) {
      console.error("API Error:", err);
      
    
      let errorMessage = "Sorry, something went wrong. Please try again.";
      
      if (err instanceof Error) {
        if (err.message.includes("Failed to fetch") || err.message.includes("NetworkError")) {
          errorMessage = "Cannot connect to server. Make sure the backend is running on http://localhost:8000";
        } else if (err.message.includes("503")) {
          errorMessage = "Server is starting up. Please wait a moment and try again.";
        } else {
          errorMessage = `Error: ${err.message}`;
        }
      }
      
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: errorMessage },
      ]);
    } finally {
      setIsLoading(false);
    }
  };


  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !isLoading) {
      e.preventDefault();
      handleSearch();
    }
  };


  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col items-center p-4 md:p-6">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">RAG Chat Assistant</h1>
          <p className="text-gray-600">Ask questions about your documents</p>
          <div className="mt-4 text-sm text-gray-500">
            Backend: <span className={`font-mono ${messages.length > 0 ? 'text-green-600' : 'text-gray-400'}`}>
              http://localhost:8000
            </span>
          </div>
        </div>

        <Card className="rounded-2xl shadow-xl border border-gray-300">
          <CardContent className="p-4 md:p-6 space-y-4">
            
       
            <div className="h-[500px] overflow-y-auto bg-white rounded-xl p-4 shadow-inner border border-gray-200 space-y-4 flex flex-col">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500 space-y-4">
                  <div className="text-5xl">📚</div>
                  <p className="text-lg">Ask a question about your documents...</p>
                  <p className="text-sm">Example: "What is machine learning?"</p>
                </div>
              ) : (
                messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`max-w-[85%] p-4 rounded-2xl shadow-sm ${
                      msg.role === "user"
                        ? "bg-blue-600 text-white ml-auto rounded-br-none"
                        : "bg-gray-100 text-gray-900 mr-auto rounded-bl-none"
                    }`}
                  >
                    <div className="font-semibold text-xs mb-1 opacity-80">
                      {msg.role === "user" ? "You" : "Assistant"}
                    </div>
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  </div>
                ))
              )}
              
             
              {isLoading && (
                <div className="max-w-[85%] p-4 rounded-2xl bg-gray-100 text-gray-900 mr-auto rounded-bl-none">
                  <div className="font-semibold text-xs mb-2 opacity-80">Assistant</div>
                  <div className="flex items-center space-x-2">
                    <div className="h-2 w-2 bg-gray-500 rounded-full animate-pulse"></div>
                    <div className="h-2 w-2 bg-gray-500 rounded-full animate-pulse delay-150"></div>
                    <div className="h-2 w-2 bg-gray-500 rounded-full animate-pulse delay-300"></div>
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="flex gap-3">
              <Input
                placeholder="Type your question here..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyPress}
                className="p-4 rounded-xl text-lg flex-grow border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                disabled={isLoading}
              />
              <Button
                className="rounded-xl px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                onClick={handleSearch}
                disabled={isLoading || !query.trim()}
              >
                {isLoading ? "Thinking..." : "Send"}
              </Button>
              {messages.length > 0 && (
                <Button
                  variant="outline"
                  className="rounded-xl px-4 border-gray-300"
                  onClick={clearChat}
                  disabled={isLoading}
                >
                  Clear
                </Button>
              )}
            </div>

            {/* Status Info */}
            <div className="text-xs text-gray-500 text-center pt-2">
              {isLoading ? "Processing your query..." : "Press Enter to send"}
            </div>
          </CardContent>
        </Card>

        {/* Footer Info */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Connected to your RAG backend • Documents are processed and searchable</p>
          <p className="mt-1">
            {messages.length > 0 
              ? `💬 ${messages.filter(m => m.role === "user").length} questions asked` 
              : "Ready to answer your questions"}
          </p>
        </div>
      </div>
    </div>
  );
}
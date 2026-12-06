"use client";

import { Message } from "ai";
import { cn } from "@/lib/utils";
import { Sparkles, Loader2 } from "lucide-react";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { ToolInvocationMessage } from "./ToolInvocationMessage";

interface MessageListProps {
  messages: Message[];
  isLoading?: boolean;
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-4 text-center">
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[#da7756]/10 mb-4">
          <Sparkles className="h-6 w-6 text-[#da7756]" />
        </div>
        <p className="text-neutral-800 font-medium text-lg mb-2">Start a conversation to generate React components</p>
        <p className="text-neutral-400 text-sm max-w-sm">I can help you create buttons, forms, cards, and more</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto px-4 py-8">
      <div className="space-y-8 max-w-3xl mx-auto w-full">
        {messages.map((message) => (
          <div
            key={message.id || message.content}
            className={cn(
              "flex gap-3",
              message.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            {message.role === "assistant" && (
              <div className="flex-shrink-0 mt-1">
                <div className="w-7 h-7 rounded-full bg-[#da7756] flex items-center justify-center">
                  <Sparkles className="h-3.5 w-3.5 text-white" />
                </div>
              </div>
            )}

            <div className={cn(
              "flex flex-col gap-1.5",
              message.role === "user" ? "items-end max-w-[75%]" : "items-start min-w-0 flex-1"
            )}>
              <div className={cn(
                "text-[0.9rem] leading-relaxed",
                message.role === "user"
                  ? "rounded-2xl px-4 py-2.5 bg-[#f5efe6] text-neutral-800"
                  : "text-neutral-700"
              )}>
                {message.parts ? (
                  <>
                    {message.parts.map((part, partIndex) => {
                      switch (part.type) {
                        case "text":
                          return message.role === "user" ? (
                            <span key={partIndex} className="whitespace-pre-wrap">{part.text}</span>
                          ) : (
                            <MarkdownRenderer
                              key={partIndex}
                              content={part.text}
                              className="prose-sm"
                            />
                          );
                        case "reasoning":
                          return (
                            <div key={partIndex} className="mt-3 p-3 bg-[#da7756]/5 rounded-lg border border-[#da7756]/10">
                              <span className="text-xs font-medium text-[#da7756] block mb-1">Reasoning</span>
                              <span className="text-sm text-neutral-600">{part.reasoning}</span>
                            </div>
                          );
                        case "tool-invocation":
                          return (
                            <ToolInvocationMessage key={partIndex} tool={part.toolInvocation} />
                          );
                        case "source":
                          return (
                            <div key={partIndex} className="mt-2 text-xs text-neutral-400">
                              Source: {JSON.stringify(part.source)}
                            </div>
                          );
                        case "step-start":
                          return partIndex > 0 ? <hr key={partIndex} className="my-4 border-neutral-100" /> : null;
                        default:
                          return null;
                      }
                    })}
                    {isLoading &&
                      message.role === "assistant" &&
                      messages.indexOf(message) === messages.length - 1 && (
                        <div className="flex items-center gap-2 mt-3 text-neutral-400">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          <span className="text-sm">Generating...</span>
                        </div>
                      )}
                  </>
                ) : message.content ? (
                  message.role === "user" ? (
                    <span className="whitespace-pre-wrap">{message.content}</span>
                  ) : (
                    <MarkdownRenderer content={message.content} className="prose-sm" />
                  )
                ) : isLoading &&
                  message.role === "assistant" &&
                  messages.indexOf(message) === messages.length - 1 ? (
                  <div className="flex items-center gap-2 text-neutral-400">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span className="text-sm">Generating...</span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
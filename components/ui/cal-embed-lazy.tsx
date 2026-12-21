'use client';

import { useEffect, useRef, useState } from "react";
import dynamic from 'next/dynamic';
import { Calendar, ExternalLink } from 'lucide-react';

// Dynamically import Cal component with no SSR - only loads when needed
const Cal = dynamic(
  () => import("@calcom/embed-react").then((mod) => mod.default),
  { 
    ssr: false,
  }
);

// Cal.com valid layout types
type BookerLayouts = 'month_view' | 'week_view' | 'column_view';

interface CalConfig {
  layout?: string;
  [key: string]: string | string[] | Record<string, string> | undefined;
}

interface CalEmbedLazyProps {
  namespace?: string;
  calLink?: string;
  config?: CalConfig;
}

const LoadingSkeleton = () => (
  <div className="flex min-h-[600px] w-full items-center justify-center">
    <p className="z-label animate-pulse">Loading calendar…</p>
  </div>
);

const ConsentPrompt = ({ onAccept }: { onAccept: () => void; onDecline?: () => void }) => (
  <div className="flex min-h-[600px] w-full items-center p-6 lg:p-12">
    <div className="max-w-lg space-y-6">
      <Calendar size={28} className="text-volt-text" aria-hidden="true" />
      <h3 className="text-2xl font-medium tracking-[-0.02em] text-text-1">Pick a time</h3>
      <p className="leading-relaxed text-text-2">
        Booking runs on Cal.com, which uses third-party cookies to manage your booking session. Load it here, or open
        it on Cal.com.
      </p>
      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        <button type="button" onClick={onAccept} className="z-btn z-btn-primary z-cut-sm justify-center">
          Load calendar <span aria-hidden="true">/</span>
        </button>
        <a
          href="https://cal.com/zynra.studio/30min"
          target="_blank"
          rel="noopener noreferrer"
          className="z-btn z-btn-ghost justify-center"
        >
          Open on Cal.com
          <ExternalLink size={14} />
        </a>
      </div>
    </div>
  </div>
);

export default function CalEmbedLazy({ 
  namespace = "30min",
  calLink = "zynra.studio/30min",
  config = { layout: "month_view" }
}: CalEmbedLazyProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [userConsent, setUserConsent] = useState<boolean | null>(null);
  const [isInView, setIsInView] = useState(false);

  // Check if element is in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isInView) {
            setIsInView(true);
          }
        });
      },
      {
        rootMargin: '200px',
        threshold: 0.01,
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [isInView]);

  // Only load Cal.com after user consent
  useEffect(() => {
    if (userConsent === true && !shouldLoad && !isInitialized) {
      setShouldLoad(true);
    }
  }, [userConsent, shouldLoad, isInitialized]);

  useEffect(() => {
    if (!shouldLoad || isInitialized) return;

    // Dynamically import and initialize Cal API only when needed
    const initCal = async () => {
      try {
        const { getCalApi } = await import("@calcom/embed-react");
        const cal = await getCalApi({ namespace });
        cal("ui", { 
          hideEventTypeDetails: false, 
          layout: (config.layout || "month_view") as BookerLayouts 
        });
        setIsInitialized(true);
      } catch (error) {
        console.error("Failed to load Cal.com:", error);
      }
    };

    // Small delay to ensure Cal component is loaded first
    const timer = setTimeout(() => {
      initCal();
    }, 100);

    return () => clearTimeout(timer);
  }, [shouldLoad, isInitialized, namespace, config.layout]);

  const handleAccept = () => {
    setUserConsent(true);
  };

  const handleDecline = () => {
    setUserConsent(false);
  };

  return (
    <div ref={containerRef} className="min-h-[600px] w-full">
      {!isInView ? (
        <LoadingSkeleton />
      ) : userConsent === null ? (
        <ConsentPrompt onAccept={handleAccept} onDecline={handleDecline} />
      ) : userConsent === false ? (
        <div className="flex items-center justify-center min-h-[600px] w-full p-8">
          <div className="max-w-md text-center space-y-4">
            <p className="text-sm text-text-2">
              You can book a meeting directly on Cal.com or reach out via email.
            </p>
            <a
              href="https://cal.com/zynra.studio/30min"
              target="_blank"
              rel="noopener noreferrer"
              className="z-btn z-btn-ghost"
            >
              Open on Cal.com
              <ExternalLink size={16} />
            </a>
          </div>
        </div>
      ) : shouldLoad ? (
        <Cal
          namespace={namespace}
          calLink={calLink}
          style={{ width: "100%", height: "100%", overflow: "scroll" }}
          config={config as Record<string, string | string[] | Record<string, string>>}
        />
      ) : (
        <LoadingSkeleton />
      )}
    </div>
  );
}

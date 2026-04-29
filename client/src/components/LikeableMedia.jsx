import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import './LikeableMedia.css';

const DOUBLE_TAP_DELAY = 260;
const MotionDiv = motion.div;

function HeartIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5A5.5 5.5 0 0 1 7.5 3 6.2 6.2 0 0 1 12 5.1 6.2 6.2 0 0 1 16.5 3 5.5 5.5 0 0 1 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"
        fill="currentColor"
      />
    </svg>
  );
}

function LikeableMedia({
  src,
  alt,
  onSingleTap,
  onDoubleTap,
  className = '',
  imageClassName = '',
}) {
  const containerRef = useRef(null);
  const tapStateRef = useRef({ lastTapAt: 0, singleTapTimer: null });
  const timeoutIdsRef = useRef([]);

  const [floatingHearts, setFloatingHearts] = useState([]);
  const [centerBurstId, setCenterBurstId] = useState(null);

  useEffect(() => {
    const tapState = tapStateRef.current;
    const timeoutIds = timeoutIdsRef.current;
    return () => {
      if (tapState.singleTapTimer) {
        clearTimeout(tapState.singleTapTimer);
      }
      timeoutIds.forEach((id) => clearTimeout(id));
    };
  }, []);

  const scheduleCleanup = (ids, maxDurationMs) => {
    const timeoutId = window.setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((heart) => !ids.includes(heart.id)));
    }, maxDurationMs + 120);
    timeoutIdsRef.current.push(timeoutId);
  };

  const spawnHearts = (x, y, count, mini = false) => {
    const now = Date.now();
    const hearts = Array.from({ length: count }, (_, index) => {
      const drift = Math.round((Math.random() - 0.5) * 52);
      const duration = 900 + Math.round(Math.random() * 380);
      const size = mini ? 14 + Math.round(Math.random() * 8) : 22 + Math.round(Math.random() * 16);
      return {
        id: `${now}-${index}-${Math.random().toString(36).slice(2, 8)}`,
        x,
        y,
        drift,
        duration,
        size,
        mini,
      };
    });

    setFloatingHearts((prev) => [...prev, ...hearts]);
    scheduleCleanup(
      hearts.map((heart) => heart.id),
      Math.max(...hearts.map((heart) => heart.duration))
    );
  };

  const triggerCenterHeart = () => {
    const burstId = Date.now();
    setCenterBurstId(burstId);
    const timeoutId = window.setTimeout(() => setCenterBurstId(null), 560);
    timeoutIdsRef.current.push(timeoutId);
  };

  const getPositionFromEvent = (event) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  };

  const handleSingleTap = (event) => {
    onSingleTap?.(event);
  };

  const handleDoubleTap = (event) => {
    const { x, y } = getPositionFromEvent(event);
    triggerCenterHeart();
    spawnHearts(x, y, 4, false);
    onDoubleTap?.(event);
  };

  const handlePointerUp = (event) => {
    const now = Date.now();
    const delta = now - tapStateRef.current.lastTapAt;

    if (tapStateRef.current.singleTapTimer) {
      clearTimeout(tapStateRef.current.singleTapTimer);
      tapStateRef.current.singleTapTimer = null;
    }

    if (delta > 0 && delta < DOUBLE_TAP_DELAY) {
      tapStateRef.current.lastTapAt = 0;
      handleDoubleTap(event);
      return;
    }

    tapStateRef.current.lastTapAt = now;
    tapStateRef.current.singleTapTimer = window.setTimeout(() => {
      handleSingleTap(event);
    }, DOUBLE_TAP_DELAY);
  };

  return (
    <div
      ref={containerRef}
      className={`likeable-media ${className}`}
      onPointerUp={handlePointerUp}
      role="button"
      tabIndex={0}
      aria-label="Like post"
    >
      <img src={src} alt={alt} className={`likeable-media__image ${imageClassName}`} />

      <div className="likeable-media__overlay" aria-hidden="true">
        {floatingHearts.map((heart) => (
          <div
            key={heart.id}
            className={`floating-heart ${heart.mini ? 'is-mini' : ''}`}
            style={{
              '--heart-x': `${heart.x}px`,
              '--heart-y': `${heart.y}px`,
              '--heart-drift': `${heart.drift}px`,
              '--heart-size': `${heart.size}px`,
              '--heart-duration': `${heart.duration}ms`,
            }}
          >
            <HeartIcon className="floating-heart__icon" />
          </div>
        ))}
      </div>

      <AnimatePresence>
        {centerBurstId && (
          <MotionDiv
            key={centerBurstId}
            className="likeable-media__center-heart"
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: 1.05, opacity: 1 }}
            exit={{ scale: 1.7, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <HeartIcon className="likeable-media__center-heart-icon" />
          </MotionDiv>
        )}
      </AnimatePresence>
    </div>
  );
}

export default LikeableMedia;

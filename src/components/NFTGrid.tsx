import React, { useEffect, useMemo, useRef, useState } from 'react';
import NFTCard from './NFTCard';
import './NFTGrid.css';

interface NFTTemplate {
  backgroundImage: string;
  title: string;
}

interface NFTItem extends NFTTemplate {
  currentBid: number;
  endsAtMs: number;
}

interface CoinGeckoNftListItem {
  id: string;
  name: string;
}

const baseNfts: NFTTemplate[] = [
  {
    backgroundImage:
      'linear-gradient(135deg, #ff7a59 0%, #ffd36b 55%, #ff4d8d 100%)',
    title: 'Sun-Glass',
  },
  {
    backgroundImage:
      'linear-gradient(135deg, #8ad6ff 0%, #c7b7ff 55%, #ffb3d9 100%)',
    title: 'Sun-Glass',
  },
  {
    backgroundImage:
      'linear-gradient(135deg, #ffb3a7 0%, #ffe2f2 55%, #ff5a3c 100%)',
    title: 'Sun-Glass',
  },
  {
    backgroundImage:
      'linear-gradient(135deg, #d7f1ff 0%, #bcd7ff 55%, #f5fbff 100%)',
    title: 'Sun-Glass',
  },
  {
    backgroundImage:
      'linear-gradient(135deg, #99b6ff 0%, #7de3ff 55%, #c9c0ff 100%)',
    title: 'Sun-Glass',
  },
  {
    backgroundImage:
      'linear-gradient(135deg, #ff8a4c 0%, #ffa9d6 55%, #ffd36b 100%)',
    title: 'Sun-Glass',
  },
];

function formatRemaining(endsAtMs: number, nowMs: number) {
  const remainingMs = Math.max(0, endsAtMs - nowMs);
  const totalSeconds = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad2 = (n: number) => String(n).padStart(2, '0');
  return `${pad2(hours)}h ${pad2(minutes)}m ${pad2(seconds)}s`;
}

function randomBid(min = 0.5, max = 9.99) {
  const v = min + Math.random() * (max - min);
  return Math.round(v * 100) / 100; // 2 decimals
}

const NFTGrid: React.FC = () => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [remoteNames, setRemoteNames] = useState<string[] | null>(null);
  const [remoteError, setRemoteError] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const ac = new AbortController();

    (async () => {
      try {
        setRemoteError(null);
        const res = await fetch('https://api.coingecko.com/api/v3/nfts/list', {
          signal: ac.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as CoinGeckoNftListItem[];
        const names = (Array.isArray(data) ? data : [])
          .map((x) => (typeof x?.name === 'string' ? x.name.trim() : ''))
          .filter(Boolean);

        setRemoteNames(names.length ? names : null);
      } catch (e) {
        if (ac.signal.aborted) return;
        setRemoteError(e instanceof Error ? e.message : 'Failed to load NFTs');
        setRemoteNames(null);
      }
    })();

    return () => ac.abort();
  }, []);

  const templates: NFTTemplate[] = useMemo(() => {
    // Replace Sun-Glass with fetched names (keep gradients).
    if (!remoteNames?.length) return baseNfts;
    return baseNfts.map((tpl, idx) => ({
      ...tpl,
      title: remoteNames[idx % remoteNames.length],
    }));
  }, [remoteNames]);

  const baseDurationMs = useMemo(() => (7 * 3600 + 9 * 60 + 12) * 1000, []);
  const makeBatch = (startMs: number) =>
    templates.map((tpl, idx): NFTItem => ({
      ...tpl,
      currentBid: randomBid(),
      endsAtMs: startMs + baseDurationMs + idx * 13_000,
    }));

  const base = useMemo(() => makeBatch(Date.now()), []);
  const baseLen = base.length;

  const [items, setItems] = useState<NFTItem[]>(() => [...base, ...base]);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  // Keep in sync with `NFTCard.css` for smooth scrolling.
  const CARD_WIDTH = 220;
  const CARD_GAP = 18;
  const STEP = CARD_WIDTH + CARD_GAP;

  // Derived from scrollLeft; updated on scroll.
  const [page, setPage] = useState(0);

  // Roughly visible cards on desktop.
  const VISIBLE_CARDS = 6;
  const PRELOAD_AHEAD = 10;

  const getPageFromScroll = () => {
    const el = viewportRef.current;
    if (!el) return 0;
    return Math.round(el.scrollLeft / STEP);
  };

  // Infinite to the right: when we approach the end, append cards from the start.
  useEffect(() => {
    const remaining = items.length - (page + VISIBLE_CARDS);
    if (remaining <= PRELOAD_AHEAD) {
      // Append a fresh batch (with its own bids) so each new card has its own value.
      setItems((prev) => [...prev, ...makeBatch(Date.now())]);
    }
  }, [items.length, page]);

  // If templates update after fetching names, refresh the list (keeps layout stable).
  useEffect(() => {
    const fresh = makeBatch(Date.now());
    setItems([...fresh, ...fresh]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templates]);

  // Keep memory bounded: trim left items while preserving the visual position.
  useEffect(() => {
    if (items.length <= baseLen * 10) return;
    if (page < baseLen * 3) return;

    const TRIM = baseLen * 2;
    setItems((prev) => prev.slice(TRIM));

    // Adjust scrollLeft so the view doesn't "jump" after trimming.
    const el = viewportRef.current;
    if (el) {
      el.scrollLeft = Math.max(0, el.scrollLeft - TRIM * STEP);
    }
    setPage((p) => Math.max(0, p - TRIM));
  }, [baseLen, items.length, page]);

  const canPrev = page > 0;
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollLeftRef = useRef(0);

  return (
    <section className="nft-section">
      <div className="nft-section-inner">
        <h2 className="nft-title">Weekly - Top NFT</h2>
        {/* Optional: keep silent on error; leaving this here for debugging if needed */}
        {/* {remoteError ? <div style={{ color: '#ef4444' }}>{remoteError}</div> : null} */}

        <div
          className="nft-viewport"
          aria-label="Top NFT carousel"
          ref={viewportRef}
          onScroll={() => setPage(getPageFromScroll())}
          onPointerDown={(e) => {
            const el = viewportRef.current;
            if (!el) return;
            isDraggingRef.current = true;
            dragStartXRef.current = e.clientX;
            dragStartScrollLeftRef.current = el.scrollLeft;
            el.setPointerCapture?.(e.pointerId);
            el.classList.add('isDragging');
          }}
          onPointerMove={(e) => {
            const el = viewportRef.current;
            if (!el) return;
            if (!isDraggingRef.current) return;
            const dx = e.clientX - dragStartXRef.current;
            el.scrollLeft = dragStartScrollLeftRef.current - dx;
          }}
          onPointerUp={(e) => {
            const el = viewportRef.current;
            if (!el) return;
            isDraggingRef.current = false;
            el.releasePointerCapture?.(e.pointerId);
            el.classList.remove('isDragging');
          }}
          onPointerCancel={(e) => {
            const el = viewportRef.current;
            if (!el) return;
            isDraggingRef.current = false;
            el.releasePointerCapture?.(e.pointerId);
            el.classList.remove('isDragging');
          }}
        >
          <div
            className="nft-track"
          >
            {items.map((nft, i) => (
              <div className="nft-slide" key={i}>
                <NFTCard
                  backgroundImage={nft.backgroundImage}
                  title={nft.title}
                  currentBid={nft.currentBid}
                  timeLeft={formatRemaining(nft.endsAtMs, nowMs)}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="carousel-controls" aria-label="Carousel navigation">
          <button
            className="carousel-btn"
            type="button"
            onClick={() => {
              const el = viewportRef.current;
              if (!el) return;
              el.scrollBy({ left: -STEP, behavior: 'smooth' });
              // page will update via onScroll
            }}
            disabled={!canPrev}
            aria-label="Previous"
          >
            ←
          </button>
          <div className="carousel-divider" aria-hidden="true" />
          <button
            className="carousel-btn"
            type="button"
            onClick={() => {
              const el = viewportRef.current;
              if (!el) return;
              el.scrollBy({ left: STEP, behavior: 'smooth' });
            }}
            aria-label="Next"
          >
            →
          </button>
        </div>
      </div>
    </section>
  );
};

export default NFTGrid;


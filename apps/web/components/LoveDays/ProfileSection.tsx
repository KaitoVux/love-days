"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  bx: string;
  by: string;
  br: string;
  glyph: string;
  color: string;
}

const SEAL_NOTES = [
  "Sealed with love · August 22, 2020",
  "Niu boà ♥ Mỉu Nem · Forever & always",
  "Every second with you is my favorite chapter",
];

const ProfileSection = () => {
  const [openNotes, setOpenNotes] = useState<{ niu: boolean; miu: boolean }>({
    niu: false,
    miu: false,
  });
  const [particles, setParticles] = useState<BurstParticle[]>([]);
  const [toastText, setToastText] = useState<string>("");
  const [showToast, setShowToast] = useState(false);

  const sealNoteIdxRef = useRef(0);
  const particleIdRef = useRef(0);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const particleTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  useEffect(() => {
    const timers = particleTimersRef.current;
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  const handleWaxSealClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const glyphs = ["♥", "✦", "♥", "·", "♥", "✧"];
    const colors = ["#9A2738", "#C19754", "#C94558", "#B36562"];

    const batchIds: number[] = [];
    const nextParticles: BurstParticle[] = Array.from({ length: 14 }, (_, i) => {
      const id = ++particleIdRef.current;
      batchIds.push(id);
      const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.35;
      const dist = 54 + Math.random() * 60;
      return {
        id,
        x: cx,
        y: cy,
        bx: `${Math.cos(angle) * dist}px`,
        by: `${Math.sin(angle) * dist - 18}px`,
        br: `${(Math.random() - 0.5) * 90}deg`,
        glyph: glyphs[i % glyphs.length],
        color: colors[i % colors.length],
      };
    });

    setParticles(prev => [...prev, ...nextParticles]);

    const cleanupTimer = setTimeout(() => {
      setParticles(prev => prev.filter(p => !batchIds.includes(p.id)));
      particleTimersRef.current.delete(cleanupTimer);
    }, 1250);
    particleTimersRef.current.add(cleanupTimer);

    const note = SEAL_NOTES[sealNoteIdxRef.current % SEAL_NOTES.length];
    sealNoteIdxRef.current += 1;
    setToastText(note);
    setShowToast(true);

    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setShowToast(false), 2600);
  };

  return (
    <section
      className="relative w-full min-w-0 flex items-center justify-center pt-4 pb-2 lg:py-4 lg:min-h-[390px]"
      aria-label="Niu boà & Mỉu Nem"
    >
      {/* Pressed Watercolor Botanical Rose & Eucalyptus Sprig */}
      <div
        className="pointer-events-none absolute -top-5 lg:-top-4 left-1/2 w-[104px] lg:w-[152px] z-[1] origin-bottom animate-botanical-sway drop-shadow-[0_6px_10px_rgba(45,29,20,0.13)]"
        aria-hidden="true"
      >
        <Image
          src="/images/botanical-sprig.png"
          alt=""
          width={313}
          height={560}
          className="w-full h-auto"
          priority
        />
      </div>

      {/* Polaroid Stage */}
      <div className="relative flex items-center justify-center w-full max-w-[348px] lg:max-w-[535px]">
        {/* Polaroid 1: Niu boà */}
        <article
          role="button"
          tabIndex={0}
          aria-expanded={openNotes.niu}
          aria-label="Niu boà — Forever yours. Toggle love note"
          onClick={() => setOpenNotes(prev => ({ ...prev, niu: !prev.niu }))}
          onKeyDown={e => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setOpenNotes(prev => ({ ...prev, niu: !prev.niu }));
            }
          }}
          className="relative z-[5] w-[50%] bg-paper-polaroid p-2 pb-3.5 lg:p-3 lg:pb-5 rounded-[2px] polaroid-shadow -rotate-[5.2deg] -mr-2 lg:-mr-[5px] -mt-3 lg:-mt-6 cursor-pointer select-none transition-all duration-500 ease-editorial hover:-translate-y-2 hover:-rotate-[2.5deg] hover:scale-[1.024] hover:z-[9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson"
        >
          <span
            className="washi-tape pointer-events-none absolute -top-2 -left-4 lg:-left-5 w-[52px] h-4 lg:w-[82px] lg:h-6 -rotate-[42deg]"
            aria-hidden="true"
          />
          <span
            className="washi-tape pointer-events-none hidden lg:block absolute -bottom-2 -left-3.5 w-[72px] h-6 rotate-[41deg]"
            aria-hidden="true"
          />

          <div className="relative w-full aspect-square overflow-hidden bg-[#dfd3c0]">
            <Image
              src="/images/niu_boa.jpg"
              alt="Niu boà"
              width={420}
              height={420}
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              priority
            />
          </div>

          <div className="mt-2.5 lg:mt-3.5 text-center">
            <h2 className="font-display italic lg:not-italic lg:font-handwriting font-semibold lg:font-normal text-[18px] lg:text-[13.5px] xl:text-[14.5px] text-[#2b211c] leading-snug">
              <span lang="vi">Niu boà</span>
              <span className="hidden lg:inline"> — Forever yours</span>
            </h2>
            <p className="block lg:hidden font-body italic text-[13.5px] text-ink-soft leading-tight mt-0.5">
              Forever yours
            </p>
            <p
              className={`font-body italic text-[13px] text-crimson overflow-hidden transition-all duration-300 ${
                openNotes.niu ? "max-h-6 opacity-100 mt-1" : "max-h-0 opacity-0 mt-0"
              }`}
            >
              “Always right beside you.”
            </p>
          </div>
        </article>

        {/* Polaroid 2: Mỉu Nem */}
        <article
          role="button"
          tabIndex={0}
          aria-expanded={openNotes.miu}
          aria-label="Mỉu Nem — Forever mine. Toggle love note"
          onClick={() => setOpenNotes(prev => ({ ...prev, miu: !prev.miu }))}
          onKeyDown={e => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setOpenNotes(prev => ({ ...prev, miu: !prev.miu }));
            }
          }}
          className="relative z-[4] w-[50%] bg-paper-polaroid p-2 pb-3.5 lg:p-3 lg:pb-5 rounded-[2px] polaroid-shadow rotate-[4.5deg] -ml-1.5 lg:-ml-1 mt-5 lg:mt-8 cursor-pointer select-none transition-all duration-500 ease-editorial hover:-translate-y-2 hover:rotate-[1.8deg] hover:scale-[1.024] hover:z-[9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson"
        >
          <span
            className="washi-tape pointer-events-none absolute -top-2 -right-4 lg:-right-5 w-[52px] h-4 lg:w-[82px] lg:h-6 rotate-[41deg]"
            aria-hidden="true"
          />
          <span
            className="washi-tape pointer-events-none hidden lg:block absolute -bottom-2 -right-3.5 w-[72px] h-6 -rotate-[41deg]"
            aria-hidden="true"
          />

          <div className="relative w-full aspect-square overflow-hidden bg-[#dfd3c0]">
            <Image
              src="/images/miu_nem.jpg"
              alt="Mỉu Nem"
              width={420}
              height={420}
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              priority
            />
          </div>

          <div className="mt-2.5 lg:mt-3.5 text-center">
            <h2 className="font-display italic lg:not-italic lg:font-handwriting font-semibold lg:font-normal text-[18px] lg:text-[13.5px] xl:text-[14.5px] text-[#2b211c] leading-snug">
              <span lang="vi">Mỉu Nem</span>
              <span className="hidden lg:inline"> — Forever mine</span>
            </h2>
            <p className="block lg:hidden font-body italic text-[13.5px] text-ink-soft leading-tight mt-0.5">
              Forever mine
            </p>
            <p
              className={`font-body italic text-[13px] text-crimson overflow-hidden transition-all duration-300 ${
                openNotes.miu ? "max-h-6 opacity-100 mt-1" : "max-h-0 opacity-0 mt-0"
              }`}
            >
              “My favorite home & story.”
            </p>
          </div>
        </article>

        {/* Hand-Poured 3D Crimson Heart Wax Seal */}
        <button
          type="button"
          onClick={handleWaxSealClick}
          aria-label="Press crimson wax heart seal"
          title="Tap the crimson wax seal ♥"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[44%] -rotate-3 z-[12] w-16 h-16 lg:w-[90px] lg:h-[90px] p-0 border-0 bg-transparent cursor-pointer drop-shadow-[0_12px_16px_rgba(68,15,23,0.38)] transition-all duration-300 ease-spring hover:scale-110 hover:rotate-3 hover:drop-shadow-[0_16px_22px_rgba(85,18,28,0.46)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson rounded-full"
        >
          <Image
            src="/images/wax-seal.png"
            alt="Crimson heart wax seal"
            width={180}
            height={180}
            className="w-full h-full object-contain pointer-events-none"
            priority
          />
        </button>
      </div>

      {/* Wax Seal Keepsake Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 bg-ink/[0.92] text-paper-card font-body italic text-[15px] px-4 py-1.5 rounded-full border border-gold/55 shadow-lg whitespace-nowrap z-20 transition-all duration-300 ${
          showToast ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        }`}
      >
        {toastText}
      </div>

      {/* Confetti Burst Particles */}
      {particles.map(p => (
        <span
          key={p.id}
          aria-hidden="true"
          className="burst-particle"
          style={
            {
              left: `${p.x}px`,
              top: `${p.y}px`,
              color: p.color,
              "--bx": p.bx,
              "--by": p.by,
              "--br": p.br,
            } as React.CSSProperties
          }
        >
          {p.glyph}
        </span>
      ))}
    </section>
  );
};

export default ProfileSection;

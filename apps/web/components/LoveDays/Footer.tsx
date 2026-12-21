const Footer = () => {
  return (
    <footer className="relative z-10 w-full max-w-[1220px] mx-auto px-4 pt-1 pb-20 lg:px-12 lg:pt-1 lg:pb-3 text-center">
      <div className="hidden lg:block h-[1.2px] mb-2 bg-gold/65" aria-hidden="true" />
      <p className="font-body italic text-[15.5px] text-ink-soft inline-flex items-center justify-center gap-1.5">
        <span>Made with</span>
        <span className="text-crimson" aria-hidden="true">
          ♥
        </span>
        <span>for us</span>
      </p>
    </footer>
  );
};

export default Footer;

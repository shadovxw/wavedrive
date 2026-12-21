import React from "react";

function Footer() {
  return (
    <footer className="px-5 py-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 font-mono text-xs text-subtle">
        <span>
          <a href="https://vrishank.shadovxw.me" className="transition-colors hover:text-fg">
            shadovxw<span className="text-accent">.</span>
          </a>{" "}
          / wave drive
        </span>
        <span>© {new Date().getFullYear()} gesture-controlled driving</span>
      </div>
    </footer>
  );
}

export default Footer;

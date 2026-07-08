"use client";

import { useEffect } from "react";

export default function TemplateScripts() {
  useEffect(() => {
    const existing = document.querySelector('script[data-template="true"]');
    if (existing) return;

    const script = document.createElement("script");
    script.src = "/template/scripts.js";
    script.async = false;
    script.dataset.template = "true";
    document.body.appendChild(script);
  }, []);

  return null;
}

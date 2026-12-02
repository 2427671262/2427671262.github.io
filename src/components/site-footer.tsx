"use client";

import { useLanguage } from "@/components/use-language";

export function SiteFooter() {
  const { isEnglish } = useLanguage();

  return (
    <footer className="site-footer">
      <p>
        © 2026 ZHENG.{" "}
        {isEnglish
          ? "All rights reserved. Unauthorized reproduction, redistribution or commercial use is prohibited."
          : "保留所有权利，未经授权禁止转载、商用或二次修改。"}
      </p>
    </footer>
  );
}

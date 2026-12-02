"use client";

import { useEffect } from "react";

/**
 * 作品内容前端防护（辅助层）。
 *
 * 边界：只能抬高普通用户顺手保存 / 拖拽的门槛，无法阻止开发者工具、
 * 浏览器缓存、网络请求抓图或截屏。真正的权属保护依赖：
 * 不传原图、图片水印、版权声明、防盗链与法律留证。
 *
 * 管理后台的输入控件不拦截，保证本地编辑可用。
 */
export function ContentProtection() {
  useEffect(() => {
    const isEditableTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(
        target.closest("input, textarea, select, .admin-shell, a, button"),
      );
    };

    const blockContextMenu = (event: MouseEvent) => {
      const target = event.target;
      const isMedia =
        target instanceof HTMLImageElement || target instanceof HTMLVideoElement;
      if (isMedia && !isEditableTarget(target)) {
        event.preventDefault();
      }
    };

    const blockDrag = (event: DragEvent) => {
      const target = event.target;
      if (target instanceof HTMLImageElement || target instanceof HTMLVideoElement) {
        event.preventDefault();
      }
    };

    const blockSelect = (event: Event) => {
      const target = event.target;
      if (target instanceof HTMLImageElement || target instanceof HTMLVideoElement) {
        event.preventDefault();
      }
    };

    document.addEventListener("contextmenu", blockContextMenu);
    document.addEventListener("dragstart", blockDrag);
    document.addEventListener("selectstart", blockSelect);

    return () => {
      document.removeEventListener("contextmenu", blockContextMenu);
      document.removeEventListener("dragstart", blockDrag);
      document.removeEventListener("selectstart", blockSelect);
    };
  }, []);

  return null;
}

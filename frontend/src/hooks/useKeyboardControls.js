import { useEffect } from "react";

export function useKeyboardControls({ onLeft, onRight, onDrop }) {
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "ArrowLeft") onLeft();
      if (e.key === "ArrowRight") onRight();
      if (e.key === " ") {
        e.preventDefault();
        onDrop();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onLeft, onRight, onDrop]);
}

import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { KeyboardEvents } from "react-native-keyboard-controller";

/**
 * How much of the screen the on-screen keyboard covers, or 0 while it is closed. It changes
 * once, as the keyboard starts to move, so the page makes room without animating its layout.
 */
export function useKeyboardHeight(): number {
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS === "web") {
      const view = window.visualViewport;
      if (!view) return;
      const measure = () => {
        const covered = Math.round(window.innerHeight - view.height * view.scale);
        // Browser toolbars also shrink the view a little as they come and go.
        setHeight(covered > 120 ? covered : 0);
      };
      view.addEventListener("resize", measure);
      return () => view.removeEventListener("resize", measure);
    }
    const shown = KeyboardEvents.addListener("keyboardWillShow", (event) => setHeight(event.height));
    const hidden = KeyboardEvents.addListener("keyboardWillHide", () => setHeight(0));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  return height;
}

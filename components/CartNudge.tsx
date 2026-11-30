"use client";

import { useCart } from "@/components/cart/CartContext";
import styles from "./CartNudge.module.css";

/** Under the project trays: a nudge toward the cart; "your cart" opens it, underlined on hover like the navbar's. */
export default function CartNudge() {
  const { open } = useCart();
  return (
    <p className={styles.nudge} data-reveal="up">
      There’s a souvenir waiting for you in{" "}
      <button type="button" className={styles.cart} onClick={open}>
        your cart
      </button>
    </p>
  );
}

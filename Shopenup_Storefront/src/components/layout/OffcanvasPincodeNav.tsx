"use client";

import { useAppContext } from "@/context/AppContext";
import PincodeInput from "./PincodeInput";

export default function OffcanvasPincodeNav() {
  const { pincode } = useAppContext();

  return (
    <li className="offcanvas-pincode-nav">
      <span className="offcanvas-nav-item offcanvas-pincode-label">
        Delivery pincode
      </span>
      <div className="offcanvas-pincode-field">
        <PincodeInput className="header-pincode-menu" />
      </div>
      {pincode && pincode.length === 6 ? (
        <p className="offcanvas-pincode-active mb-0">
          Delivering to <strong>{pincode}</strong>
        </p>
      ) : null}
    </li>
  );
}

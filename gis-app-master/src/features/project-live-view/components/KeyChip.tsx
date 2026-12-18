import { LayoutGrid, Menu } from "lucide-react";
import { KeyChipProps } from "../types";
import styles from "./ProjectLiveView.module.css";

const KeyChip = ({ color, children }: KeyChipProps) => (
  <span className={styles.key} data-color={color}>
    {color && <i aria-hidden="true" />}
    <b>{children}</b>
  </span>
);

export const ListGridIcons = () => (
  <span className={styles.listGrid} aria-hidden="true">
    <span>
      <Menu size={15} />
    </span>
    <span>
      <LayoutGrid size={15} />
    </span>
  </span>
);

export default KeyChip;

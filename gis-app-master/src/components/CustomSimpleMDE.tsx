"use client";
import React, { forwardRef } from "react";
import dynamic from "next/dynamic";
import type { SimpleMDEReactProps } from "react-simplemde-editor";

const SimpleMDEEditor = dynamic(() => import("react-simplemde-editor"), {
  ssr: false,
});

type Props = SimpleMDEReactProps & {
  inputRef?: (instance: HTMLDivElement | null) => void;
};

function assignRef<T>(ref: React.Ref<T> | undefined, value: T) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref && typeof ref === "object" && "current" in ref) {
    // @ts-expect-error – ignore readonly typing for compatibility
    ref.current = value;
  }
}

const CustomSimpleMDE = forwardRef<HTMLDivElement, Props>(
  ({ inputRef, ...restProps }, ref) => {
    const combinedRef = (node: HTMLDivElement | null) => {
      assignRef(ref, node);
      if (inputRef) inputRef(node);
    };

    return <SimpleMDEEditor {...restProps} ref={combinedRef} />;
  }
);

CustomSimpleMDE.displayName = "CustomSimpleMDE";

export default CustomSimpleMDE;

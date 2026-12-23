"use client";
/* eslint-disable @next/next/no-img-element */

import type { ImgHTMLAttributes } from "react";
import { useIdle } from "./hooks";

/** A lazy picture that also waits for the page to have opened: some browsers fetch
 *  lazy pictures two screens ahead, in the way of the headline. Give it a width and a
 *  height, so its place is kept. */
export function Later({ src, ...rest }: ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  const open = useIdle();
  return (
    <>
      <img alt="" loading="lazy" decoding="async" {...rest} src={open ? src : undefined} />
      <noscript>
        <img alt="" {...rest} src={src} />
      </noscript>
    </>
  );
}

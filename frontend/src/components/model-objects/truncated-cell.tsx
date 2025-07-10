import React, { useRef, useEffect, useState } from 'react';
import { Tooltip } from 'primereact/tooltip';

interface TruncatedCellProps{
    text: string | undefined;
    className?: string;
    maxWidth: string;
    width?: string;
}

export default function TruncatedCell ({ text, className, width, maxWidth = '20%' }:TruncatedCellProps) {
  const spanRef = useRef<HTMLDivElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);
  const [tooltipId] = useState(() => 'tooltip-' + Math.random().toString(36).slice(2));

  useEffect(() => {
    const el = spanRef.current;
    if (el && el.offsetWidth < el.scrollWidth) {
      setIsTruncated(true);
    } else {
      setIsTruncated(false);
    }
  }, [text]);

  return (
    <>
      {isTruncated && <Tooltip target={`#${tooltipId}`} content={text} />}
      <div
        id={tooltipId}
        ref={spanRef}
        className={`truncate-dynamic ${className}`}
        style={{ maxWidth, width }}
      >
        {text}
      </div>
    </>
  );
};

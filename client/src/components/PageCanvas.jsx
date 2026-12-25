import { memo, useEffect, useRef } from 'react';
import { MONTHS, YEAR } from '../../../shared/options.js';
import { drawPage, fontsReady, PAGE } from '../lib/calendar.js';

export default memo(function PageCanvas({ month, picture, scale = 1, className, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    let gone = false;
    drawPage(ref.current, month, picture, scale);
    fontsReady.then(() => { if (!gone && ref.current) drawPage(ref.current, month, picture, scale); });
    return () => { gone = true; };
  }, [month, picture, scale]);
  const { name, festival } = MONTHS[month - 1];
  return (
    <canvas ref={ref} className={className} width={PAGE.w * scale} height={PAGE.h * scale} role="img"
      aria-label={`${name} ${YEAR} calendar page, ${festival}`} {...rest} />
  );
});

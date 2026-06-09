import React, { Children, cloneElement, forwardRef, isValidElement, useEffect, useMemo, useRef, useState, useImperativeHandle } from 'react';
import './CardSwap.css';

export const Card = forwardRef(({ customClass, ...rest }, ref) => (
  <div ref={ref} {...rest} className={`card ${customClass ?? ''} ${rest.className ?? ''}`.trim()} />
));
Card.displayName = 'Card';

const makeSlot = (i, distX, distY, total) => ({
  x: i * distX,
  y: -i * distY,
  z: -i * distX * 1.5,
  zIndex: total - i
});

const CardSwap = forwardRef(({
  width = 500,
  height = 400,
  cardDistance = 60,
  verticalDistance = 70,
  delay = 5000,
  pauseOnHover = false,
  onCardClick,
  onActiveIndexChange,
  skewAmount = 6,
  children
}, ref) => {
  const childArr = useMemo(() => Children.toArray(children), [children]);
  const total = childArr.length;

  const [activeOrder, setActiveOrder] = useState(() => Array.from({ length: total }, (_, i) => i));
  const [droppingCard, setDroppingCard] = useState(null);

  const activeOrderRef = useRef(activeOrder);
  activeOrderRef.current = activeOrder;

  const intervalRef = useRef(null);
  const isHovered = useRef(false);

  const swap = () => {
    if (total < 2) return;

    const [front, ...rest] = activeOrderRef.current;
    
    // Set the front card as dropping
    setDroppingCard(front);
    
    // Immediately move the other cards forward, placing the dropping card at the back
    const nextOrder = [...rest, front];
    setActiveOrder(nextOrder);
    
    if (onActiveIndexChange) {
      onActiveIndexChange(rest[0]);
    }

    // After 600ms (matching the drop transition duration), clear the dropping state
    setTimeout(() => {
      setDroppingCard(null);
    }, 600);
  };

  const triggerSwap = () => {
    if (total < 2) return;
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    swap();
    if (!isHovered.current || !pauseOnHover) {
      intervalRef.current = setInterval(swap, delay);
    }
  };

  // Expose the swap function to parent
  useImperativeHandle(ref, () => ({
    swap: triggerSwap
  }));

  useEffect(() => {
    if (total < 2) return;

    intervalRef.current = setInterval(() => {
      if (!isHovered.current || !pauseOnHover) {
        swap();
      }
    }, delay);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [delay, pauseOnHover, total]);

  const handleMouseEnter = () => {
    isHovered.current = true;
    if (pauseOnHover && intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const handleMouseLeave = () => {
    isHovered.current = false;
    if (pauseOnHover && !intervalRef.current) {
      intervalRef.current = setInterval(swap, delay);
    }
  };

  const rendered = childArr.map((child, originalIndex) => {
    if (!isValidElement(child)) return child;

    const stackIndex = activeOrder.indexOf(originalIndex);
    const isDropping = droppingCard === originalIndex;
    const slot = makeSlot(stackIndex, cardDistance, verticalDistance, total);

    // Style for the card
    const cardStyle = isDropping
      ? {
          width,
          height,
          transform: 'translate3d(-50%, calc(-50% + 500px), -150px) skewY(0deg)',
          zIndex: 1,
          transition: 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1), z-index 0.6s',
          ...(child.props.style ?? {})
        }
      : {
          width,
          height,
          transform: `translate3d(calc(-50% + ${slot.x}px), calc(-50% + ${slot.y}px), ${slot.z}px) skewY(${skewAmount}deg)`,
          zIndex: slot.zIndex,
          transition: 'transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), z-index 0.8s',
          ...(child.props.style ?? {})
        };

    return cloneElement(child, {
      key: originalIndex,
      style: cardStyle,
      onClick: e => {
        child.props.onClick?.(e);
        onCardClick?.(originalIndex);
        // If it's the front card, trigger manual swap
        if (activeOrder[0] === originalIndex && droppingCard === null) {
          triggerSwap();
        }
      }
    });
  });

  return (
    <div
      className="card-swap-container"
      style={{ width, height }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {rendered}
    </div>
  );
});

CardSwap.displayName = 'CardSwap';

export default CardSwap;

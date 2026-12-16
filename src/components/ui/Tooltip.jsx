import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { createPortal } from 'react-dom';

const Tooltip = ({ text, children, position = 'top' }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [tooltipStyle, setTooltipStyle] = useState({
        top: -9999,
        left: -9999,
        arrowLeft: '50%',
        arrowTop: '50%',
        actualPosition: position
    });
    const triggerRef = useRef(null);
    const tooltipRef = useRef(null);

    const updatePosition = () => {
        if (!triggerRef.current) return;

        const triggerRect = triggerRef.current.getBoundingClientRect();
        const tooltipEl = tooltipRef.current;
        const tooltipWidth = tooltipEl ? tooltipEl.offsetWidth : 220;
        const tooltipHeight = tooltipEl ? tooltipEl.offsetHeight : 60;

        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        const padding = 12;
        const gap = 8;

        if (position === 'left' || position === 'right') {
            let actualPos = position;
            if (position === 'left' && triggerRect.left - tooltipWidth - gap < padding) {
                actualPos = 'right';
            } else if (position === 'right' && triggerRect.right + tooltipWidth + gap > windowWidth - padding) {
                actualPos = 'left';
            }

            let left = 0;
            if (actualPos === 'left') {
                left = triggerRect.left - tooltipWidth - gap;
            } else {
                left = triggerRect.right + gap;
            }
            left = Math.max(padding, Math.min(windowWidth - padding - tooltipWidth, left));

            const triggerCenterY = triggerRect.top + triggerRect.height / 2;
            let top = triggerCenterY - tooltipHeight / 2;
            top = Math.max(padding, Math.min(windowHeight - padding - tooltipHeight, top));

            const rawArrowTop = triggerCenterY - top;
            const arrowTop = Math.max(8, Math.min(tooltipHeight - 8, rawArrowTop));

            setTooltipStyle({
                top,
                left,
                arrowLeft: actualPos === 'left' ? '100%' : '0%',
                arrowTop: `${arrowTop}px`,
                actualPosition: actualPos
            });
            return;
        }

        // Top or Bottom (default)
        const triggerCenterX = triggerRect.left + triggerRect.width / 2;

        // Viewport horizontal clamping
        let tooltipLeft = triggerCenterX - tooltipWidth / 2;
        if (tooltipLeft < padding) {
            tooltipLeft = padding;
        } else if (tooltipLeft + tooltipWidth > windowWidth - padding) {
            tooltipLeft = Math.max(padding, windowWidth - padding - tooltipWidth);
        }

        // Arrow position relative to the tooltip box
        const rawArrowLeft = triggerCenterX - tooltipLeft;
        const arrowLeft = Math.max(12, Math.min(tooltipWidth - 12, rawArrowLeft));

        // Viewport vertical auto-flip
        let actualPos = position;
        if (position === 'top') {
            if (triggerRect.top - tooltipHeight - gap < padding && triggerRect.bottom + tooltipHeight + gap <= windowHeight - padding) {
                actualPos = 'bottom';
            }
        } else if (position === 'bottom') {
            if (triggerRect.bottom + tooltipHeight + gap > windowHeight - padding && triggerRect.top - tooltipHeight - gap >= padding) {
                actualPos = 'top';
            }
        }

        let top = 0;
        if (actualPos === 'top') {
            top = triggerRect.top - tooltipHeight - gap;
        } else {
            top = triggerRect.bottom + gap;
        }
        top = Math.max(padding, Math.min(windowHeight - padding - tooltipHeight, top));

        setTooltipStyle({
            top,
            left: tooltipLeft,
            arrowLeft: `${arrowLeft}px`,
            arrowTop: '50%',
            actualPosition: actualPos
        });
    };

    useLayoutEffect(() => {
        if (isVisible) {
            updatePosition();
        }
    }, [isVisible, text]);

    const handleMouseEnter = () => {
        setIsVisible(true);
    };

    const handleMouseLeave = () => {
        setIsVisible(false);
    };

    useEffect(() => {
        if (!isVisible) return;

        const handleScrollOrResize = () => updatePosition();
        window.addEventListener('scroll', handleScrollOrResize, true);
        window.addEventListener('resize', handleScrollOrResize);

        return () => {
            window.removeEventListener('scroll', handleScrollOrResize, true);
            window.removeEventListener('resize', handleScrollOrResize);
        };
    }, [isVisible]);

    return (
        <>
            <div
                ref={triggerRef}
                style={{ display: 'inline-flex', alignItems: 'center' }}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
            >
                {children}
            </div>
            {isVisible && createPortal(
                <div
                    ref={tooltipRef}
                    style={{
                        position: 'fixed',
                        top: tooltipStyle.top,
                        left: tooltipStyle.left,
                        padding: '8px 12px',
                        background: 'rgba(26, 26, 30, 0.96)',
                        backdropFilter: 'blur(8px)',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        borderRadius: '6px',
                        color: '#f3f4f6',
                        fontSize: '11px',
                        zIndex: 99999,
                        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.55)',
                        pointerEvents: 'none',
                        textAlign: 'left',
                        minWidth: '150px',
                        maxWidth: '280px',
                        lineHeight: '1.45',
                        whiteSpace: 'normal',
                        opacity: tooltipStyle.top === -9999 ? 0 : 1,
                        transition: 'opacity 0.1s ease'
                    }}
                >
                    {text}
                    {/* Directional Arrow */}
                    <div style={{
                        position: 'absolute',
                        ...(tooltipStyle.actualPosition === 'top' ? {
                            left: tooltipStyle.arrowLeft,
                            marginLeft: '-5px',
                            top: '100%',
                            borderTop: '5px solid #1a1a1e',
                            borderLeft: '5px solid transparent',
                            borderRight: '5px solid transparent'
                        } : tooltipStyle.actualPosition === 'bottom' ? {
                            left: tooltipStyle.arrowLeft,
                            marginLeft: '-5px',
                            bottom: '100%',
                            borderBottom: '5px solid #1a1a1e',
                            borderLeft: '5px solid transparent',
                            borderRight: '5px solid transparent'
                        } : tooltipStyle.actualPosition === 'left' ? {
                            top: tooltipStyle.arrowTop,
                            marginTop: '-5px',
                            left: '100%',
                            borderLeft: '5px solid #1a1a1e',
                            borderTop: '5px solid transparent',
                            borderBottom: '5px solid transparent'
                        } : {
                            top: tooltipStyle.arrowTop,
                            marginTop: '-5px',
                            right: '100%',
                            borderRight: '5px solid #1a1a1e',
                            borderTop: '5px solid transparent',
                            borderBottom: '5px solid transparent'
                        })
                    }} />
                </div>,
                document.body
            )}
        </>
    );
};

export default Tooltip;

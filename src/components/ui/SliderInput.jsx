import React, { useState, useEffect } from 'react';
import { CircleHelp } from 'lucide-react';
import Tooltip from './Tooltip';

const SliderInput = ({
    label,
    value,
    min = 0,
    max = 100,
    onChange,
    unit = '',
    step = 1,
    disabled = false,
    tooltip // New prop
}) => {
    // ... (local state logic same)
    const [localValue, setLocalValue] = useState(value);

    // ... (hooks and handlers same)
    useEffect(() => {
        setLocalValue(value);
    }, [value]);

    const handleSliderChange = (e) => {
        const newVal = Number(e.target.value);
        setLocalValue(newVal);
        onChange(newVal);
    };

    const handleInputChange = (e) => {
        const val = e.target.value;
        setLocalValue(val);
        // Only trigger change if valid number
        if (val !== '' && !isNaN(val)) {
            let num = Number(val);
            // Removed aggressive clamping here to allow typing (e.g. typing "1" when min is "100")
            onChange(num);
        }
    };

    const handleBlur = () => {
        let num = Number(localValue);
        if (isNaN(num)) num = min;
        if (num < min) num = min;
        if (num > max) num = max;
        setLocalValue(num);
        onChange(num);
    };

    const handleWheel = (e) => {
        if (document.activeElement === e.target) {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -step : step;
            let newVal = Number(localValue) + delta;
            if (newVal < min) newVal = min;
            if (newVal > max) newVal = max;
            setLocalValue(newVal);
            onChange(newVal);
        }
    };

    return (
        <div style={{ marginBottom: '16px', opacity: disabled ? 0.5 : 1, pointerEvents: disabled ? 'none' : 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', alignItems: 'center' }}>
                <label style={{ fontSize: '13px', color: 'var(--text-secondary)', flex: 1 }}>{label}</label>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {tooltip && (
                        <Tooltip text={tooltip}>
                            <CircleHelp
                                size={14}
                                style={{
                                    opacity: 0.6,
                                    cursor: 'help',
                                    color: 'var(--text-secondary)'
                                }}
                                onMouseEnter={(e) => e.target.style.opacity = 1}
                                onMouseLeave={(e) => e.target.style.opacity = 0.6}
                            />
                        </Tooltip>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <input
                            type="number"
                            value={localValue}
                            onChange={handleInputChange}
                            onBlur={handleBlur}
                            onWheel={handleWheel}
                            min={min}
                            max={max}
                            step={step}
                            style={{
                                // 64 px: room for "10000" in Segoe UI (Windows), whose digits are wider than on macOS
                                width: '64px',
                                boxSizing: 'border-box',
                                background: 'var(--card-bg)',
                                border: '1px solid var(--card-border)',
                                borderRadius: '4px',
                                color: 'var(--text-primary)',
                                padding: '2px 4px',
                                fontSize: '12px',
                                textAlign: 'right',
                                outline: 'none'
                            }}
                        />
                        {unit && <span style={{ fontSize: '12px', color: 'var(--text-secondary)', minWidth: '15px' }}>{unit}</span>}
                    </div>
                </div>
            </div>
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={Number(localValue) || min}
                onChange={handleSliderChange}
                style={{ width: '100%', accentColor: 'var(--accent-color)', cursor: 'pointer' }}
            />
        </div>
    );
};

export default SliderInput;

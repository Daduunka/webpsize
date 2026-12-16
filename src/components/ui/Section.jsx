import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

const Section = ({ title, icon: Icon, children, defaultOpen = true, className = '' }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    // Synchronize open state when defaultOpen changes to true (e.g. applying profile with watermark)
    useEffect(() => {
        if (defaultOpen) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setIsOpen(true);
        }
    }, [defaultOpen]);

    return (
        <div className={className} style={{ borderBottom: '1px solid var(--card-border)', marginBottom: '16px', paddingBottom: '8px' }}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-primary)',
                    padding: '8px 0',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 600
                }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {Icon && <Icon size={16} className="text-accent" />}
                    <span>{title}</span>
                </div>
                {isOpen ? <ChevronDown size={14} color="var(--text-secondary)" /> : <ChevronRight size={14} color="var(--text-secondary)" />}
            </button>

            {isOpen && (
                <div style={{ animation: 'fadeIn 0.2s ease-out' }}>
                    {children}
                </div>
            )}
        </div>
    );
};

export default Section;

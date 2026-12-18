'use client';

import React from 'react';
import { DevicesIcon, XIcon } from '@/components/Icons';
import { usePlayer } from '@/state/PlayerContext';

export function ConnectDeviceModal() {
  const { devices, activeDevice, selectDevice, playbackSettings, toggleExclusiveMode, setActiveModal } = usePlayer();

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Connect to a device">
      <div className="modal-sheet">
        <div className="modal-head">
          <div>
            <h3>
              <DevicesIcon size={17} /> Connect / Multi-Device Picker
            </h3>
            <p className="modal-sub">
              Listening on <strong className="text-emerald">{activeDevice.name}</strong>
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={() => setActiveModal(null)}>
            <XIcon size={20} />
          </button>
        </div>

        <div className="modal-body-scroll">
          {devices.map((dev) => (
            <button
              key={dev.id}
              type="button"
              className={`option-card ${dev.isActive ? 'is-selected' : ''}`}
              onClick={() => selectDevice(dev.id)}
            >
              <div>
                <div className="option-title">
                  {dev.name}
                  {dev.supportsLossless && <span className="badge-platinum">LOSSLESS</span>}
                  {dev.supportsExclusiveDac && <span className="badge-dac">DAC</span>}
                </div>
                <div className="option-desc">
                  {dev.codecLabel}
                  {typeof dev.batteryPct === 'number' ? ` • Battery ${dev.batteryPct}%` : ''}
                </div>
              </div>
              <span className={dev.isActive ? 'text-emerald' : 'text-muted'}>
                {dev.isActive ? 'Active' : 'Switch'}
              </span>
            </button>
          ))}

          {activeDevice.supportsExclusiveDac && (
            <div className="dac-companion-box">
              <div>
                <div className="option-title">Exclusive DAC Hardware Control</div>
                <div className="option-desc">Bypass OS mixer for bit-perfect 24-bit/44.1kHz output</div>
              </div>
              <button
                type="button"
                className={`pill-btn ${playbackSettings.exclusiveMode ? 'is-active-outline' : ''}`}
                onClick={toggleExclusiveMode}
              >
                {playbackSettings.exclusiveMode ? 'Exclusive ON' : 'Enable Exclusive'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

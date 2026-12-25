import React from 'react';
import { ENGINEERING_COMPARISON } from '../data/products';

export const EngineeringSection: React.FC = () => {
  return (
    <section
      id="engineering"
      className="w-full bg-[#DCE0E6] border-t border-[#C8CDD6] py-20 lg:py-24"
    >
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        {/* Asymmetric Craftsmanship Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <p className="text-[12px] font-medium tracking-[0.06em] uppercase text-[#565C67]">
              Materials & Acoustics
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-[#181A1F] text-balance">
              Machined aluminum built for neutral studio clarity.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#474D57] max-w-[46ch]">
              Every Aura3D enclosure uses bead-blasted anodized aluminum paired with
              copper-ringed dynamic transducers and woven acoustic textiles. Switch the
              3D studio above to Explode mode to inspect the driver stack directly.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-1">
            <div className="border-t border-[#AEB5C2] pt-4">
              <p className="font-mono-num text-[26px] font-medium text-[#181A1F]">40 mm</p>
              <p className="mt-1 text-[13px] font-medium text-[#181A1F]">Beryllium Drivers</p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#525864]">
                Custom tuned for low harmonic distortion across 10 Hz to 40 kHz.
              </p>
            </div>
            <div className="border-t border-[#AEB5C2] pt-4">
              <p className="font-mono-num text-[26px] font-medium text-[#181A1F]">44 dB</p>
              <p className="mt-1 text-[13px] font-medium text-[#181A1F]">Adaptive ANC</p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#525864]">
                Dual-feedforward microphones silence cabin and urban low-end hum.
              </p>
            </div>
            <div className="border-t border-[#AEB5C2] pt-4">
              <p className="font-mono-num text-[26px] font-medium text-[#181A1F]">42 hrs</p>
              <p className="mt-1 text-[13px] font-medium text-[#181A1F]">Endurance</p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#525864]">
                Quick USB-C top-up adds 5 hours of wireless playback in 10 minutes.
              </p>
            </div>
          </div>
        </div>

        {/* Hairline Specification Comparison Table */}
        <div id="specs" className="mt-16 pt-12 border-t border-[#C4C9D3]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <h3 className="font-display text-[22px] font-semibold tracking-[-0.015em] text-[#181A1F]">
              Lineup Comparison
            </h3>
            <p className="text-[13px] text-[#5C6370]">
              Measured under standard studio acoustic conditions
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#B6BCC8] text-[12px] font-medium text-[#565C67]">
                  <th className="py-3 pr-4">Model</th>
                  <th className="py-3 px-4">Form Factor</th>
                  <th className="py-3 px-4">Driver</th>
                  <th className="py-3 px-4">Isolation / DSP</th>
                  <th className="py-3 px-4">Power</th>
                  <th className="py-3 pl-4 text-right">Weight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C8CDD6] text-[14px]">
                {ENGINEERING_COMPARISON.map((row) => (
                  <tr key={row.model} className="hover:bg-[#D3D8E0]/60 transition-colors">
                    <td className="py-3.5 pr-4 font-medium text-[#181A1F] whitespace-nowrap">
                      {row.model}
                    </td>
                    <td className="py-3.5 px-4 text-[#474D57] whitespace-nowrap">{row.type}</td>
                    <td className="py-3.5 px-4 font-mono-num text-[13px] text-[#181A1F] whitespace-nowrap">
                      {row.driver}
                    </td>
                    <td className="py-3.5 px-4 text-[#474D57] whitespace-nowrap">{row.anc}</td>
                    <td className="py-3.5 px-4 font-mono-num text-[13px] text-[#474D57] whitespace-nowrap">
                      {row.battery}
                    </td>
                    <td className="py-3.5 pl-4 text-right font-mono-num text-[13px] text-[#181A1F] whitespace-nowrap">
                      {row.weight}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};

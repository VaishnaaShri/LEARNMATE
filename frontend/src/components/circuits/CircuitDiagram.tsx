import React, { useState } from 'react';
import type { SupportedLanguage, TopicId } from '../../types/learnmate';

interface CircuitDiagramProps {
  topicId: TopicId;
  language: SupportedLanguage;
}

export const CircuitDiagram: React.FC<CircuitDiagramProps> = ({ topicId, language }) => {
  const [voltage, setVoltage] = useState(12);
  const [r1, setR1] = useState(4);
  const [r2, setR2] = useState(8);

  const seriesTotal = r1 + r2;
  const parallelTotal = (r1 * r2) / (r1 + r2);
  const ohmsCurrent = voltage / r1;
  const seriesCurrent = voltage / seriesTotal;
  const seriesV1 = seriesCurrent * r1;
  const seriesV2 = seriesCurrent * r2;
  const parallelI1 = voltage / r1;
  const parallelI2 = voltage / r2;
  const parallelTotalI = parallelI1 + parallelI2;

  const isTa = language === 'ta';

  return (
    <div className="space-y-4">
      <figure className="m-0 space-y-3">
        <div
          className="rounded-lg p-4 flex items-center justify-center overflow-x-auto"
          style={{
            backgroundColor: 'var(--lm-surface-subtle)',
            border: 'var(--lm-border-width) solid var(--lm-border)',
          }}
        >
          {topicId === 'ohms-law' && (
            <svg
              viewBox="0 0 420 200"
              className="w-full max-w-[440px] h-auto"
              role="img"
              aria-labelledby="svg-ohm-title svg-ohm-desc"
            >
              <title id="svg-ohm-title">
                {isTa ? 'ஓம் விதி ஒற்றை சுற்று வரைபடம்' : 'Ohm’s Law Single-Loop Circuit Diagram'}
              </title>
              <desc id="svg-ohm-desc">
                {isTa
                  ? `இடதுபுறம் ${voltage} வோல்ட் மின்கலம், வலதுபுறம் ${r1} ஓம் மின்தடை. மின்னோட்டம் ${ohmsCurrent.toFixed(2)} ஆம்பியர்.`
                  : `A ${voltage} volt DC source on the left connected clockwise through a single loop to a ${r1} ohm resistor on the right. Resulting current is ${ohmsCurrent.toFixed(2)} amperes.`}
              </desc>
              {/* Main loop wire */}
              <path
                d="M 90 50 L 330 50 L 330 155 L 90 155 Z"
                fill="none"
                stroke="var(--lm-ink)"
                strokeWidth="3"
              />
              {/* Source cutout */}
              <rect x="65" y="74" width="50" height="58" fill="var(--lm-surface-subtle)" />
              <circle cx="90" cy="103" r="24" fill="var(--lm-surface)" stroke="var(--lm-accent)" strokeWidth="3" />
              <text x="90" y="96" textAnchor="middle" fill="var(--lm-ink)" fontSize="14" fontWeight="700">
                +
              </text>
              <text x="90" y="118" textAnchor="middle" fill="var(--lm-ink)" fontSize="14" fontWeight="700">
                −
              </text>
              <text x="34" y="108" textAnchor="middle" fill="var(--lm-ink)" fontSize="13" fontWeight="600">
                {voltage} V
              </text>
              {/* Resistor cutout */}
              <rect x="305" y="74" width="50" height="58" fill="var(--lm-surface-subtle)" />
              <rect x="314" y="73" width="32" height="60" rx="4" fill="var(--lm-surface)" stroke="var(--lm-accent)" strokeWidth="3" />
              <text x="378" y="108" textAnchor="middle" fill="var(--lm-ink)" fontSize="13" fontWeight="600">
                {r1} Ω
              </text>
              {/* Current arrow */}
              <polygon points="222,50 206,42 206,58" fill="var(--lm-accent)" />
              <text x="210" y="34" textAnchor="middle" fill="var(--lm-ink)" fontSize="13" fontWeight="600">
                I = {ohmsCurrent.toFixed(2)} A
              </text>
              <text x="210" y="178" textAnchor="middle" fill="var(--lm-ink-secondary)" fontSize="12">
                {isTa ? 'திரும்பும் பாதை (Return Wire)' : 'Return Wire to Negative Terminal'}
              </text>
            </svg>
          )}

          {topicId === 'series-circuits' && (
            <svg
              viewBox="0 0 460 200"
              className="w-full max-w-[460px] h-auto"
              role="img"
              aria-labelledby="svg-series-title svg-series-desc"
            >
              <title id="svg-series-title">
                {isTa ? 'தொடர் சுற்று வரைபடம்' : 'Series Circuit Diagram with Two Resistors'}
              </title>
              <desc id="svg-series-desc">
                {isTa
                  ? `${voltage} வோல்ட் மின்கலத்துடன் ${r1} ஓம் மற்றும் ${r2} ஓம் மின்தடைகள் தொடராக இணைக்கப்பட்டுள்ளன. மொத்த மின்னோட்டம் ${seriesCurrent.toFixed(2)} ஆம்பியர்.`
                  : `A ${voltage} volt DC source connected in series through R1 (${r1} ohms) and R2 (${r2} ohms) along one loop. Total resistance is ${seriesTotal} ohms and shared current is ${seriesCurrent.toFixed(2)} amperes.`}
              </desc>
              <path
                d="M 80 55 L 390 55 L 390 150 L 80 150 Z"
                fill="none"
                stroke="var(--lm-ink)"
                strokeWidth="3"
              />
              {/* Source */}
              <circle cx="80" cy="103" r="24" fill="var(--lm-surface)" stroke="var(--lm-accent)" strokeWidth="3" />
              <text x="80" y="96" textAnchor="middle" fill="var(--lm-ink)" fontSize="14" fontWeight="700">+</text>
              <text x="80" y="118" textAnchor="middle" fill="var(--lm-ink)" fontSize="14" fontWeight="700">−</text>
              <text x="30" y="108" textAnchor="middle" fill="var(--lm-ink)" fontSize="13" fontWeight="600">
                {voltage} V
              </text>
              {/* R1 */}
              <rect x="145" y="38" width="76" height="34" rx="4" fill="var(--lm-surface)" stroke="var(--lm-accent)" strokeWidth="3" />
              <text x="183" y="60" textAnchor="middle" fill="var(--lm-ink)" fontSize="13" fontWeight="600">
                R₁ {r1}Ω
              </text>
              <text x="183" y="26" textAnchor="middle" fill="var(--lm-ink-secondary)" fontSize="12">
                V₁ = {seriesV1.toFixed(1)} V
              </text>
              {/* R2 */}
              <rect x="265" y="38" width="76" height="34" rx="4" fill="var(--lm-surface)" stroke="var(--lm-accent)" strokeWidth="3" />
              <text x="303" y="60" textAnchor="middle" fill="var(--lm-ink)" fontSize="13" fontWeight="600">
                R₂ {r2}Ω
              </text>
              <text x="303" y="26" textAnchor="middle" fill="var(--lm-ink-secondary)" fontSize="12">
                V₂ = {seriesV2.toFixed(1)} V
              </text>
              {/* Current indicator */}
              <polygon points="240,150 256,142 256,158" fill="var(--lm-accent)" />
              <text x="238" y="178" textAnchor="middle" fill="var(--lm-ink)" fontSize="13" fontWeight="600">
                I = {seriesCurrent.toFixed(2)} A ({isTa ? 'அனைத்து இடத்திலும் சமம்' : 'same everywhere'})
              </text>
            </svg>
          )}

          {topicId === 'parallel-circuits' && (
            <svg
              viewBox="0 0 460 215"
              className="w-full max-w-[460px] h-auto"
              role="img"
              aria-labelledby="svg-par-title svg-par-desc"
            >
              <title id="svg-par-title">
                {isTa ? 'இணை சுற்று வரைபடம்' : 'Parallel Circuit Diagram with Two Branches'}
              </title>
              <desc id="svg-par-desc">
                {isTa
                  ? `${voltage} வோல்ட் மூலத்துடன் R1 (${r1} ஓம்) மற்றும் R2 (${r2} ஓம்) இணைக் கிளைகளாக இணைக்கப்பட்டுள்ளன. மொத்த மின்னோட்டம் ${parallelTotalI.toFixed(2)} ஆம்பியர்.`
                  : `A ${voltage} volt DC source connected to two parallel vertical branches: R1 (${r1} ohms, ${parallelI1.toFixed(2)} amperes) and R2 (${r2} ohms, ${parallelI2.toFixed(2)} amperes). Total current is ${parallelTotalI.toFixed(2)} amperes and equivalent resistance is ${parallelTotal.toFixed(2)} ohms.`}
              </desc>
              {/* Top & Bottom rails */}
              <path
                d="M 80 48 L 365 48 L 365 162 L 80 162 Z"
                fill="none"
                stroke="var(--lm-ink)"
                strokeWidth="3"
              />
              {/* Middle branch */}
              <line x1="230" y1="48" x2="230" y2="162" stroke="var(--lm-ink)" strokeWidth="3" />
              <circle cx="230" cy="48" r="4.5" fill="var(--lm-ink)" />
              <circle cx="230" cy="162" r="4.5" fill="var(--lm-ink)" />
              {/* Source */}
              <circle cx="80" cy="105" r="24" fill="var(--lm-surface)" stroke="var(--lm-accent)" strokeWidth="3" />
              <text x="80" y="98" textAnchor="middle" fill="var(--lm-ink)" fontSize="14" fontWeight="700">+</text>
              <text x="80" y="120" textAnchor="middle" fill="var(--lm-ink)" fontSize="14" fontWeight="700">−</text>
              <text x="30" y="110" textAnchor="middle" fill="var(--lm-ink)" fontSize="13" fontWeight="600">
                {voltage} V
              </text>
              {/* Branch 1 */}
              <rect x="212" y="75" width="36" height="60" rx="4" fill="var(--lm-surface)" stroke="var(--lm-accent)" strokeWidth="3" />
              <text x="230" y="101" textAnchor="middle" fill="var(--lm-ink)" fontSize="11" fontWeight="700">R₁</text>
              <text x="230" y="118" textAnchor="middle" fill="var(--lm-ink)" fontSize="11" fontWeight="600">{r1}Ω</text>
              <text x="174" y="110" textAnchor="middle" fill="var(--lm-ink-secondary)" fontSize="11.5" fontWeight="600">
                {parallelI1.toFixed(2)} A
              </text>
              {/* Branch 2 */}
              <rect x="347" y="75" width="36" height="60" rx="4" fill="var(--lm-surface)" stroke="var(--lm-accent)" strokeWidth="3" />
              <text x="365" y="101" textAnchor="middle" fill="var(--lm-ink)" fontSize="11" fontWeight="700">R₂</text>
              <text x="365" y="118" textAnchor="middle" fill="var(--lm-ink)" fontSize="11" fontWeight="600">{r2}Ω</text>
              <text x="415" y="110" textAnchor="middle" fill="var(--lm-ink-secondary)" fontSize="11.5" fontWeight="600">
                {parallelI2.toFixed(2)} A
              </text>
              <text x="158" y="30" textAnchor="middle" fill="var(--lm-ink)" fontSize="12.5" fontWeight="600">
                I_total = {parallelTotalI.toFixed(2)} A
              </text>
              <text x="230" y="192" textAnchor="middle" fill="var(--lm-ink-secondary)" fontSize="12">
                {isTa
                  ? `சமமான மின்தடை R_total = ${parallelTotal.toFixed(2)} Ω`
                  : `Equivalent R_total = ${parallelTotal.toFixed(2)} Ω`}
              </text>
            </svg>
          )}
        </div>
        <figcaption className="text-xs m-0" style={{ color: 'var(--lm-ink-muted)' }}>
          {isTa
            ? 'மின்னழுத்தம் மற்றும் மின்தடை மதிப்புகளை மாற்றி நேரடி கணக்கீடுகளைப் பரிசோதிக்கவும்.'
            : 'Adjust voltage and resistor sliders below to explore deterministic formula outputs with live screen-reader descriptions.'}
        </figcaption>
      </figure>

      {/* Interactive deterministic formula explorer */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <label htmlFor={`slider-v-${topicId}`} className="font-medium" style={{ color: 'var(--lm-ink)' }}>
              {isTa ? 'மின்னழுத்தம் (V)' : 'Voltage (V)'}
            </label>
            <span className="lm-mono font-semibold">{voltage} V</span>
          </div>
          <input
            id={`slider-v-${topicId}`}
            type="range"
            min={2}
            max={24}
            step={2}
            value={voltage}
            onChange={(e) => setVoltage(Number(e.target.value))}
            className="w-full accent-[var(--lm-accent)]"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <label htmlFor={`slider-r1-${topicId}`} className="font-medium" style={{ color: 'var(--lm-ink)' }}>
              {topicId === 'ohms-law'
                ? isTa
                  ? 'மின்தடை (R)'
                  : 'Resistance (R)'
                : isTa
                  ? 'மின்தடை R₁'
                  : 'Resistor R₁'}
            </label>
            <span className="lm-mono font-semibold">{r1} Ω</span>
          </div>
          <input
            id={`slider-r1-${topicId}`}
            type="range"
            min={2}
            max={20}
            step={2}
            value={r1}
            onChange={(e) => setR1(Number(e.target.value))}
            className="w-full accent-[var(--lm-accent)]"
          />
        </div>

        {topicId !== 'ohms-law' && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <label htmlFor={`slider-r2-${topicId}`} className="font-medium" style={{ color: 'var(--lm-ink)' }}>
                {isTa ? 'மின்தடை R₂' : 'Resistor R₂'}
              </label>
              <span className="lm-mono font-semibold">{r2} Ω</span>
            </div>
            <input
              id={`slider-r2-${topicId}`}
              type="range"
              min={2}
              max={20}
              step={2}
              value={r2}
              onChange={(e) => setR2(Number(e.target.value))}
              className="w-full accent-[var(--lm-accent)]"
            />
          </div>
        )}
      </div>

      {/* Live screen-reader readout */}
      <div
        aria-live="polite"
        className="lm-panel-subtle px-4 py-3 text-sm grid grid-cols-1 sm:grid-cols-3 gap-3 lm-tabular"
      >
        {topicId === 'ohms-law' && (
          <>
            <div>
              <span className="block text-xs" style={{ color: 'var(--lm-ink-muted)' }}>
                {isTa ? 'சூத்திரம்' : 'Formula'}
              </span>
              <span className="lm-mono font-semibold">I = {voltage} / {r1}</span>
            </div>
            <div>
              <span className="block text-xs" style={{ color: 'var(--lm-ink-muted)' }}>
                {isTa ? 'மின்னோட்டம்' : 'Current (I)'}
              </span>
              <span className="lm-mono font-semibold">{ohmsCurrent.toFixed(2)} A</span>
            </div>
            <div>
              <span className="block text-xs" style={{ color: 'var(--lm-ink-muted)' }}>
                {isTa ? 'சரிபார்ப்பு' : 'Verification'}
              </span>
              <span className="lm-mono font-semibold">
                {ohmsCurrent.toFixed(2)} × {r1} = {voltage} V
              </span>
            </div>
          </>
        )}
        {topicId === 'series-circuits' && (
          <>
            <div>
              <span className="block text-xs" style={{ color: 'var(--lm-ink-muted)' }}>
                {isTa ? 'மொத்த மின்தடை' : 'Total Resistance'}
              </span>
              <span className="lm-mono font-semibold">{seriesTotal} Ω</span>
            </div>
            <div>
              <span className="block text-xs" style={{ color: 'var(--lm-ink-muted)' }}>
                {isTa ? 'பொது மின்னோட்டம்' : 'Shared Current'}
              </span>
              <span className="lm-mono font-semibold">{seriesCurrent.toFixed(2)} A</span>
            </div>
            <div>
              <span className="block text-xs" style={{ color: 'var(--lm-ink-muted)' }}>
                {isTa ? 'மின்னழுத்தப் பகிர்வு' : 'Voltage Drops'}
              </span>
              <span className="lm-mono font-semibold">
                V₁ {seriesV1.toFixed(1)}V · V₂ {seriesV2.toFixed(1)}V
              </span>
            </div>
          </>
        )}
        {topicId === 'parallel-circuits' && (
          <>
            <div>
              <span className="block text-xs" style={{ color: 'var(--lm-ink-muted)' }}>
                {isTa ? 'சமமான மின்தடை' : 'Equivalent R_total'}
              </span>
              <span className="lm-mono font-semibold">{parallelTotal.toFixed(2)} Ω</span>
            </div>
            <div>
              <span className="block text-xs" style={{ color: 'var(--lm-ink-muted)' }}>
                {isTa ? 'கிளை மின்னோட்டங்கள்' : 'Branch Currents'}
              </span>
              <span className="lm-mono font-semibold">
                I₁ {parallelI1.toFixed(2)}A · I₂ {parallelI2.toFixed(2)}A
              </span>
            </div>
            <div>
              <span className="block text-xs" style={{ color: 'var(--lm-ink-muted)' }}>
                {isTa ? 'மொத்த மின்னோட்டம்' : 'Total Current'}
              </span>
              <span className="lm-mono font-semibold">{parallelTotalI.toFixed(2)} A</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

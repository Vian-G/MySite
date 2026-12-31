import { useState, type PointerEvent } from 'react';
import { heatingFault, heatingRuns } from '@/config/buggy-logs';
import { useWidth } from '@/hooks/use-width';
import './BuggyCharts.css';

const HOURS = 4.5, STEP = 120;
const runs = [
  { key: 'november', name: 'November 14', heaters: 'four heaters', ...heatingRuns.november },
  { key: 'december', name: 'December 3', heaters: 'three heaters', ...heatingRuns.december },
] as const;
const line = (points: number[][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
const clock = (seconds: number) => `${Math.floor(seconds / 3600)} h ${String(Math.floor((seconds % 3600) / 60)).padStart(2, '0')} min`;
/** The nearest logged average, or nothing once a run has ended. */
const reading = ({ average, seconds, last }: typeof runs[number], time: number) =>
  time > seconds ? null : average[Math.round(time / STEP)] ?? last;

const box = { left: 40, right: 12, top: 18, bottom: 28 };

/** Two real heating runs, and the moment the controller stopped the second one. */
export function HeatRuns() {
  const [mainRef, width] = useWidth<HTMLDivElement>();
  const [endRef, endWidth] = useWidth<HTMLDivElement>(360);
  const [time, setTime] = useState<number | null>(null);
  const height = 340;
  const x = (seconds: number) => box.left + (seconds / 3600 / HOURS) * (width - box.left - box.right);
  const y = (celsius: number) => box.top + (1 - celsius / 190) * (height - box.top - box.bottom);
  const endX = (seconds: number) => box.left + ((seconds + 120) / 120) * (endWidth - box.left - box.right);
  const endY = (celsius: number) => box.top + (1 - (celsius - 90) / 50) * (height - box.top - box.bottom);
  const [november, december] = runs;
  const stop = heatingFault[heatingFault.length - 1];
  const pick = (event: PointerEvent<SVGSVGElement>) => {
    const { left } = event.currentTarget.getBoundingClientRect();
    setTime(Math.min(november.seconds, Math.max(0, ((event.clientX - left - box.left) / (width - box.left - box.right)) * HOURS * 3600)));
  };
  const label = (value: number | null) => (value === null ? 'off' : `${Math.round(value)} °C`);

  return (
    <div className="heat" data-testid="heat-runs">
      <figure>
        <h3 className="site-entry-title">Average temperature</h3>
        <output className="chart-readout">
          {time === null ? 'Point at the chart to read both runs.' : `${clock(time)}: November 14 ${label(reading(november, time))}, December 3 ${label(reading(december, time))}`}
        </output>
        <div ref={mainRef}>
          <svg width={width} height={height} role="img" onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setTime(null)}
            aria-label="Average heating box temperature. November 14 rose from 26 to 176 °C in 4 hours 17 minutes. December 3 rose from 22 to 126 °C before the controller stopped it at 3 hours 28 minutes.">
            <g className="chart-grid">{[0, 50, 100, 150].map((value) => <path key={value} d={`M${box.left} ${y(value)}H${width - box.right}`} />)}</g>
            <g className="chart-text">
              {[0, 50, 100, 150].map((value) => <text key={value} x={box.left - 8} y={y(value) + 4} textAnchor="end">{value}</text>)}
              {[0, 1, 2, 3, 4].map((hour) => <text key={hour} x={x(hour * 3600)} y={height - 8} textAnchor="middle">{hour} h</text>)}
            </g>
            {runs.map((run) => <path key={run.key} className="heat-line" data-run={run.key} d={line([...run.average.map((value, i) => [x(i * STEP), y(value)]), [x(run.seconds), y(run.last)]])} />)}
            <g className="chart-text heat-name">
              <text x={x(7600)} y={y(163)} textAnchor="end" className="heat-strong">{november.name}</text>
              <text x={x(7600)} y={y(163) + 17} textAnchor="end">{november.heaters}</text>
              <text x={x(9000)} y={y(78)} className="heat-strong">{december.name}</text>
              <text x={x(9000)} y={y(78) + 17}>{december.heaters}</text>
            </g>
            <path className="heat-stop" d={`M${x(december.seconds) - 5} ${y(december.last) - 5}l10 10m0 -10l-10 10`} />
            {time !== null && (
              <g>
                <path className="chart-cursor" d={`M${x(time)} ${box.top}V${height - box.bottom}`} />
                {runs.map((run) => { const value = reading(run, time); return value !== null && <circle key={run.key} className="heat-dot" data-run={run.key} cx={x(time)} cy={y(value)} r="5" />; })}
              </g>
            )}
          </svg>
        </div>
      </figure>
      <figure>
        <h3 className="site-entry-title">The last two minutes of December 3</h3>
        <p className="chart-readout">Each line is one sensor.</p>
        <div ref={endRef}>
          <svg width={endWidth} height={height} role="img" aria-label="Four sensors in the last two minutes. Three stay between 122 and 128 °C. One falls from 131 to 99 °C in ten seconds, and the heaters switch off.">
            <g className="chart-grid">{[90, 100, 110, 120, 130].map((value) => <path key={value} d={`M${box.left} ${endY(value)}H${endWidth - box.right}`} />)}</g>
            <g className="chart-text">
              {[90, 100, 110, 120, 130].map((value) => <text key={value} x={box.left - 8} y={endY(value) + 4} textAnchor="end">{value}</text>)}
              {[-120, -60, 0].map((second) => <text key={second} x={endX(second)} y={height - 8} textAnchor={second === 0 ? 'end' : 'middle'}>{second ? `${-second} s before` : 'Off'}</text>)}
            </g>
            <path className="chart-cursor" d={`M${endX(0)} ${box.top}V${height - box.bottom}`} />
            {[1, 2, 4, 3].map((sensor) => <path key={sensor} className="heat-line" data-run={sensor === 3 ? 'november' : 'december'} data-thin={sensor !== 3 || undefined} d={line(heatingFault.map((row) => [endX(row[0]), endY(row[sensor])]))} />)}
            <g className="chart-text heat-name">
              <text x={endX(-14)} y={endY(stop[3]) - 14} textAnchor="end" className="heat-strong">One sensor drops</text>
              <text x={endX(-14)} y={endY(stop[3]) + 3} textAnchor="end">32 °C in ten seconds</text>
            </g>
          </svg>
        </div>
      </figure>
      <details>
        <summary>Temperatures by the half hour</summary>
        <table>
          <thead><tr><th scope="col">Time</th>{runs.map(({ key, name }) => <th key={key} scope="col">{name}</th>)}</tr></thead>
          <tbody>
            {Array.from({ length: 9 }, (_, i) => i * 1800).map((seconds) => (
              <tr key={seconds}><th scope="row">{clock(seconds)}</th>{runs.map((run) => <td key={run.key}>{label(reading(run, seconds))}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

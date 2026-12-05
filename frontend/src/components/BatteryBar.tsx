export default function BatteryBar({ value }: { value: number }) {
  const width = Math.max(0, Math.min(100, value));
  return (
    <div>
      <div className="battery">Pin {value}%</div>
      <div
        className="battery-bar"
        role="meter"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Pin ${value}%`}
      >
        <div style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

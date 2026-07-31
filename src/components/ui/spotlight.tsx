type SpotlightProps = {
  className?: string;
  fill?: string;
};

export function Spotlight({ className = '', fill = 'white' }: SpotlightProps) {
  return (
    <div
      className={`spotlight ${className}`.trim()}
      aria-hidden="true"
      style={{
        background: `radial-gradient(circle, color-mix(in srgb, ${fill} 55%, transparent) 0%, transparent 68%)`,
      }}
    />
  );
}
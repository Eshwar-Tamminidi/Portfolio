import Spline from '@splinetool/react-spline';

type SplineSceneProps = {
  scene: string;
  className?: string;
};

export function SplineScene({ scene, className = '' }: SplineSceneProps) {
  return (
    <div className={className}>
      <Spline scene={scene} />
    </div>
  );
}
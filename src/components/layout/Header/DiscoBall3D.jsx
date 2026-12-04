import { useEffect, useRef } from 'react';
import p5 from 'p5';

export default function DiscoBall3D({ isRave = false }) {
  const containerRef = useRef(null);
  const sketchRef = useRef(null);
  const isHoveredRef = useRef(false);
  const isRaveRef = useRef(isRave);
  isRaveRef.current = isRave;

  // Create the p5 sketch once; isRave is read from a ref, so toggling
  // the disco doesn't tear down and rebuild the canvas.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;

    const sketch = (p) => {
      let rotationY = 0;
      let lastFullRotation = 0;
      let flashIntensity = 0;

      p.setup = () => {
        // p5 runs setup asynchronously: if the effect was already cleaned up
        // (React StrictMode mounts twice in dev), don't leave a stray canvas.
        if (cancelled) {
          p.noLoop();
          p.remove();
          return;
        }
        const size = 26; // ~1.6rem in pixels
        const canvas = p.createCanvas(size, size, p.WEBGL);
        canvas.parent(container);
        p.smooth();
      };

      // Draw UV Sphere with quad grid (like Blender)
      const drawUVSphere = (radius, latSegments, lonSegments, fgColor, discoLineWidth) => {
        p.stroke(fgColor);
        p.strokeWeight(discoLineWidth);
        p.noFill();

        // Draw latitude lines (horizontal circles)
        for (let lat = 0; lat <= latSegments; lat++) {
          const theta = (lat / latSegments) * p.PI;
          const y = -radius * p.cos(theta);
          const ringRadius = radius * p.sin(theta);

          p.beginShape();
          for (let lon = 0; lon <= lonSegments; lon++) {
            const phi = (lon / lonSegments) * p.TWO_PI;
            const x = ringRadius * p.cos(phi);
            const z = ringRadius * p.sin(phi);
            p.vertex(x, y, z);
          }
          p.endShape();
        }

        // Draw longitude lines (vertical circles)
        for (let lon = 0; lon < lonSegments; lon++) {
          const phi = (lon / lonSegments) * p.TWO_PI;

          p.beginShape();
          for (let lat = 0; lat <= latSegments; lat++) {
            const theta = (lat / latSegments) * p.PI;
            const y = -radius * p.cos(theta);
            const ringRadius = radius * p.sin(theta);
            const x = ringRadius * p.cos(phi);
            const z = ringRadius * p.sin(phi);
            p.vertex(x, y, z);
          }
          p.endShape();
        }
      };

      p.draw = () => {
        if (cancelled) return;
        p.clear();

        // Get CSS variables
        const styles = getComputedStyle(document.documentElement);
        const fgColor = styles.getPropertyValue('--color-fg').trim();
        const bgColor = styles.getPropertyValue('--color-bg').trim();
        const discoLineWidth = parseFloat(styles.getPropertyValue('--disco-line-width')) || 0.5;
        const detailX = parseInt(styles.getPropertyValue('--disco-detail-x')) || 8;
        const detailY = parseInt(styles.getPropertyValue('--disco-detail-y')) || 8;

        // Lighting
        p.ambientLight(255);
        p.directionalLight(255, 255, 255, 0, 0, -1);

        // Rotation on Y-axis only
        // Hover swaps to the other mode's speed: light mode hover -> fast, dark mode hover -> slow
        const fastSpeed = 0.025;
        const slowSpeed = 0.01;
        if (isHoveredRef.current) {
          rotationY += isRaveRef.current ? slowSpeed : fastSpeed;
        } else {
          rotationY += isRaveRef.current ? fastSpeed : slowSpeed;
        }

        // Check for full rotation and trigger flash
        const currentRotation = Math.floor(rotationY / p.TWO_PI);
        if (currentRotation > lastFullRotation) {
          lastFullRotation = currentRotation;
          flashIntensity = 255; // Full white flash
        }

        // Fade out flash
        if (flashIntensity > 0) {
          flashIntensity *= 0.85; // Fast fade
          if (flashIntensity < 1) flashIntensity = 0;
        }

        p.rotateY(rotationY);

        // First: Draw solid sphere (background to hide back lines)
        p.push();
        p.fill(bgColor);
        p.noStroke();
        p.sphere(10, 24, 24);
        p.pop();

        // Second: Draw UV sphere grid on top
        drawUVSphere(10, detailY, detailX, fgColor, discoLineWidth);

        // Third: Draw white flash in center when rotation completes
        if (flashIntensity > 0) {
          p.push();
          p.fill(255, 255, 255, flashIntensity);
          p.noStroke();
          p.sphere(3); // Small sphere in the center
          p.pop();
        }
      };
    };

    sketchRef.current = new p5(sketch);

    return () => {
      cancelled = true;
      if (sketchRef.current) {
        sketchRef.current.remove();
        sketchRef.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => { isHoveredRef.current = true; }}
      onMouseLeave={() => { isHoveredRef.current = false; }}
      style={{
        width: '26px',
        height: '26px',
        display: 'inline-block',
        verticalAlign: 'middle'
      }}
    />
  );
}

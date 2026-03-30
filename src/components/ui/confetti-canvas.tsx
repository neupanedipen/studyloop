"use client";

import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
};

const COLORS = ["#67e8f9", "#fde68a", "#86efac", "#f9a8d4", "#c4b5fd"];

export function ConfettiCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) {
      return;
    }

    const context = canvas.getContext("2d");
    if (context === null) {
      return;
    }

    let frame = 0;
    let animationFrame = 0;
    const particles: Particle[] = [];

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      context.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    };

    const seedParticles = () => {
      particles.length = 0;
      for (let index = 0; index < 140; index += 1) {
        particles.push({
          x: canvas.offsetWidth / 2,
          y: canvas.offsetHeight * 0.2,
          speedX: (Math.random() - 0.5) * 8,
          speedY: Math.random() * -6 - 2,
          size: Math.random() * 8 + 4,
          rotation: Math.random() * Math.PI,
          rotationSpeed: (Math.random() - 0.5) * 0.18,
          color: COLORS[index % COLORS.length],
        });
      }
    };

    const render = () => {
      frame += 1;
      context.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

      particles.forEach((particle) => {
        particle.x += particle.speedX;
        particle.y += particle.speedY;
        particle.speedY += 0.08;
        particle.rotation += particle.rotationSpeed;

        context.save();
        context.translate(particle.x, particle.y);
        context.rotate(particle.rotation);
        context.fillStyle = particle.color;
        context.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 0.7);
        context.restore();
      });

      if (frame < 260) {
        animationFrame = window.requestAnimationFrame(render);
      }
    };

    resize();
    seedParticles();
    animationFrame = window.requestAnimationFrame(render);
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}

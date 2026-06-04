@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap');
@import "tailwindcss";

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}

body {
  background-color: #0b0f19;
  font-family: var(--font-sans);
  color: #f3f4f6;
}

/* Custom scrollbar specs */
.scrollbar-thin::-webkit-scrollbar {
  width: 5px;
  height: 5px;
}

.scrollbar-thin::-webkit-scrollbar-track {
  background: #0d121c;
}

.scrollbar-thin::-webkit-scrollbar-thumb {
  background: #1f2937;
  border-radius: 4px;
}

.scrollbar-thin::-webkit-scrollbar-thumb:hover {
  background: #374151;
}

/* Fluid 3D Liquid Floating Spheres & Pulse Keyframes */
@keyframes float {
  0%, 100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-20px) scale(1.05);
  }
}

@keyframes float-delay {
  0%, 100% {
    transform: translateY(0) scale(1.05);
  }
  50% {
    transform: translateY(20px) scale(0.95);
  }
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  75% { transform: translateX(4px); }
}

.animate-float {
  animation: float 8s ease-in-out infinite;
}

.animation-delay-500 {
  animation-delay: 1.5s;
}

.animation-delay-1000 {
  animation-delay: 3s;
}

.animate-pulse-slow {
  animation: pulse 12s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.animate-shake {
  animation: shake 0.2s ease-in-out infinite;
  animation-iteration-count: 2;
}

/* VaeLUX Multi-Color Cycle Custom Animation */
@keyframes color-cycle {
  0%, 100% {
    color: #ef4444; /* Red */
    filter: drop-shadow(0 0 4px rgba(239, 68, 68, 0.6));
  }
  25% {
    color: #3b82f6; /* Blue */
    filter: drop-shadow(0 0 4px rgba(59, 130, 246, 0.6));
  }
  50% {
    color: #10b981; /* Green */
    filter: drop-shadow(0 0 4px rgba(16, 185, 129, 0.6));
  }
  75% {
    color: #f59e0b; /* Yellow */
    filter: drop-shadow(0 0 4px rgba(245, 158, 11, 0.6));
  }
}

.animate-lux-color {
  animation: color-cycle 5s ease-in-out infinite;
}


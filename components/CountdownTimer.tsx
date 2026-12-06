"use client";

import { useEffect, useState } from "react";

type CountdownTimerProps = {
  targetTime: string;
  label: string;
};

function getTimeLeft(targetTime: string) {
  const diff = new Date(targetTime).getTime() - Date.now();

  if (diff <= 0) return null;

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds };
}

export default function CountdownTimer({
  targetTime,
  label,
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(targetTime));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft(targetTime));
    }, 1000);

    return () => clearInterval(timer);
  }, [targetTime]);

  if (!timeLeft) {
    return (
      <div className="rounded-lg border bg-gray-50 p-4 text-sm text-gray-500">
        {label} has ended.
      </div>
    );
  }

  const units = [
    { label: "Days", value: timeLeft.days },
    { label: "Hours", value: timeLeft.hours },
    { label: "Minutes", value: timeLeft.minutes },
    { label: "Seconds", value: timeLeft.seconds },
  ];

  return (
    <div className="rounded-lg border bg-gray-50 p-4">
      <p className="text-sm font-medium text-gray-600">{label}</p>

      <div className="mt-3 flex gap-3">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="min-w-16 rounded-md bg-black px-3 py-2 text-center text-white"
          >
            <div className="text-xl font-bold tabular-nums">
              {String(unit.value).padStart(2, "0")}
            </div>
            <div className="text-[10px] uppercase tracking-wide text-gray-300">
              {unit.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
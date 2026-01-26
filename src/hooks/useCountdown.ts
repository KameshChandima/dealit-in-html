import { useEffect, useMemo, useState } from "react";

type TimeLeft = {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
};

function calculateTimeLeft(target: Date): TimeLeft {
    const diff = Math.max(0, target.getTime() - Date.now());
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / (24 * 60 * 60));
    const hours = Math.floor((totalSeconds % (24 * 60 * 60)) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return { days, hours, minutes, seconds };
}

export function useCountdown(endTime?: string | Date) {
    const target = useMemo(() => {
        if (!endTime) return null;
        return endTime instanceof Date ? endTime : new Date(endTime);
    }, [endTime]);

    const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
        target ? calculateTimeLeft(target) : { days: 0, hours: 0, minutes: 0, seconds: 0 }
    );

    useEffect(() => {
        if (!target) return;

        const interval = setInterval(() => {
            setTimeLeft(calculateTimeLeft(target));
        }, 1000);

        return () => clearInterval(interval);
    }, [target]);

    const isExpired = !target || target.getTime() <= Date.now();

    return { timeLeft, isExpired };
}

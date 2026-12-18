import { LazyMotion, domAnimation, m } from "motion/react";
import { cn } from "@/utils/cn";
const ShimmerButton = ({
  text = "Shimmer",
  className,
  duration = 1.2,
  onClick, replayKey, ...props
}) => {
  return (
    <LazyMotion features={domAnimation}>
      <button type="button" {...props}
        onClick={onClick}
        className={cn(
          "animated-button shimmer",
          className
        )}
      >
        <m.span
          key={replayKey}
          className="shimmer-text"
          animate={{
            backgroundPosition: ["0% 0%", "-200% 0%"],
          }}
          transition={{
            repeat: 1,
            duration: duration,
            ease: "linear",
          }}
        >
          {text}
        </m.span>
      </button>
    </LazyMotion>
  );
};

export default ShimmerButton;

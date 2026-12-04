import { ImageResponse } from "next/og";

export const size = {
  width: 192,
  height: 192,
};
export const contentType = "image/png";

const NAVY = "#002855";
const NAVY_DARK = "#001A38";
const GOLD = "#EAAA00";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: NAVY,
          borderRadius: 40,
        }}
      >
        <svg
          width="148"
          height="148"
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M60 10 L104 25 V58 C104 85 85 103 60 112 C35 103 16 85 16 58 V25 L60 10 Z"
            fill={NAVY_DARK}
            stroke={GOLD}
            strokeWidth="6.5"
            strokeLinejoin="round"
          />
          <path
            d="M35 37 H50 L60 67 L70 37 H85 L66 87 H54 L35 37 Z"
            fill={GOLD}
          />
        </svg>
      </div>
    ),
    {
      ...size,
    },
  );
}

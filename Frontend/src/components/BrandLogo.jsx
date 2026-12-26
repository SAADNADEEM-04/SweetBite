export default function BrandLogo({ light = false, sizeClass = "text-3xl" }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* Cupcake Emblem */}
      <svg
        viewBox="0 0 48 48"
        className="h-9 w-9 shrink-0"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Cherry on top */}
        <circle cx="24" cy="7" r="3.5" fill="#D85B6B" />
        {/* Frosting swirl */}
        <path
          d="M12 24C10 17 15 11 24 11C33 11 38 17 36 24C37.5 25.2 37.5 27.5 35.5 28.5H12.5C10.5 27.5 10.5 25.2 12 24Z"
          fill={light ? "#FCEEEB" : "#F6C8CE"}
          stroke={light ? "#FDF3F0" : "#3E1412"}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Cupcake wrapper */}
        <path
          d="M14 28.5H34L31 41C30.7 42.2 29.6 43 28.4 43H19.6C18.4 43 17.3 42.2 17 41L14 28.5Z"
          fill={light ? "#D85B6B" : "#6F322A"}
          stroke={light ? "#FDF3F0" : "#3E1412"}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Wrapper ribs */}
        <path
          d="M20 29L21 42M24 29V42M28 29L27 42"
          stroke={light ? "#FDF3F0" : "#FDF3F0"}
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>

      <span
        className={`font-script ${sizeClass} font-bold tracking-wide ${
          light ? "text-white" : "text-[#3E1412]"
        }`}
      >
        SweetBite
      </span>
    </span>
  );
}

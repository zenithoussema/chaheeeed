import { cn } from "@/lib/utils";

export function Sprig({
  className,
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 160 250"
      fill="none"
      aria-hidden="true"
      className={cn(flip && "-scale-x-100", className)}
    >
      <path
        d="M86 244C88 198 75 143 47 74"
        stroke="#9BA88F"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M78 188C64 168 42 158 22 162C31 183 54 191 78 188Z"
        fill="#B9C1AC"
        fillOpacity=".55"
      />
      <path
        d="M80 188C78 163 85 141 102 127C105 151 96 174 80 188Z"
        fill="#AAB49B"
        fillOpacity=".5"
      />
      <path
        d="M70 138C53 118 31 111 12 118C23 139 46 146 70 138Z"
        fill="#C3CBB7"
        fillOpacity=".55"
      />
      <path
        d="M73 139C75 113 88 92 108 82C108 108 96 128 73 139Z"
        fill="#B2BCA3"
        fillOpacity=".5"
      />
      <path
        d="M59 96C43 76 24 68 7 74C17 96 40 103 59 96Z"
        fill="#B9C1AC"
        fillOpacity=".45"
      />
      <path
        d="M62 97C68 75 82 60 101 54C99 76 84 91 62 97Z"
        fill="#C7CEBC"
        fillOpacity=".5"
      />
      <path
        d="M47 74C43 52 49 36 64 24"
        stroke="#9BA88F"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <g transform="translate(44 14)">
        <ellipse cx="20" cy="8" rx="9" ry="5" fill="#D9B4B9" fillOpacity=".8" transform="rotate(-18 20 8)" />
        <ellipse cx="31" cy="16" rx="9" ry="5" fill="#D6AEB4" fillOpacity=".75" transform="rotate(36 31 16)" />
        <ellipse cx="27" cy="28" rx="9" ry="5" fill="#DFC0C4" fillOpacity=".8" transform="rotate(94 27 28)" />
        <ellipse cx="12" cy="28" rx="9" ry="5" fill="#D3A9B0" fillOpacity=".75" transform="rotate(145 12 28)" />
        <ellipse cx="8" cy="15" rx="9" ry="5" fill="#E3C7CB" fillOpacity=".8" transform="rotate(-138 8 15)" />
        <circle cx="20" cy="18" r="5.5" fill="#C29A86" />
        <circle cx="18.5" cy="16.5" r="1.2" fill="#FFFAF6" fillOpacity=".65" />
      </g>
      <g transform="translate(96 72)" opacity=".9">
        <circle cx="0" cy="0" r="3.4" fill="#D9B4B9" />
        <circle cx="8" cy="4" r="5" fill="#C7CEBC" />
        <circle cx="-5" cy="9" r="4" fill="#E3C7CB" />
      </g>
    </svg>
  );
}

export function RoseLine({
  className,
  stroke = "#B98E94",
}: {
  className?: string;
  stroke?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M60 22C48 15 31 22 27 36C23 50 31 63 44 66C36 74 35 88 45 96C55 104 70 101 77 91C82 98 92 101 99 95C108 87 107 72 98 66C107 59 109 45 101 37C92 27 77 28 70 36C71 30 67 25 60 22Z"
        stroke={stroke}
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeOpacity=".7"
      />
      <path
        d="M60 38C52 33 43 37 41 45C39 53 44 60 52 61C46 66 46 75 52 80C59 85 68 82 72 75C76 80 83 81 88 77C94 72 93 63 88 59C93 55 93 47 88 43C82 38 74 40 71 46C71 42 66 38 60 38Z"
        stroke={stroke}
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity=".55"
      />
      <path
        d="M60 50C55 47 50 50 49 55C48 60 52 64 57 64C60 68 66 68 69 64C73 60 71 54 66 52C64 50 62 50 60 50Z"
        stroke={stroke}
        strokeWidth="1"
        strokeOpacity=".65"
      />
      <path
        d="M60 95C61 106 58 115 51 121"
        stroke="#9BA88F"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity=".8"
      />
      <path
        d="M60 104C69 100 78 102 84 109C75 114 66 112 60 104Z"
        fill="#B9C1AC"
        fillOpacity=".55"
      />
    </svg>
  );
}

export function Daisy({
  className,
  petal = "#F2E4D8",
  center = "#C3A47E",
}: {
  className?: string;
  petal?: string;
  center?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {Array.from({ length: 10 }).map((_, index) => (
        <ellipse
          key={index}
          cx="60"
          cy="35"
          rx="7.5"
          ry="20"
          fill={petal}
          stroke="#D9C4B9"
          strokeWidth=".7"
          transform={`rotate(${index * 36} 60 60)`}
        />
      ))}
      <circle cx="60" cy="60" r="10" fill={center} />
      <circle cx="57" cy="57" r="3" fill="#FFFAF6" fillOpacity=".35" />
    </svg>
  );
}

export function StarDoodle({
  className,
  size = 16,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M10 1.5C10.5 6.5 13.5 9.5 18.5 10C13.5 10.5 10.5 13.5 10 18.5C9.5 13.5 6.5 10.5 1.5 10C6.5 9.5 9.5 6.5 10 1.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function HeartDoodle({
  className,
  size = 14,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 20.5C10.6 19.2 3 14.1 3 8.6C3 5.9 5.1 3.8 7.7 3.8C9.3 3.8 10.9 4.7 12 6.1C13.1 4.7 14.7 3.8 16.3 3.8C18.9 3.8 21 5.9 21 8.6C21 14.1 13.4 19.2 12 20.5Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FloralDivider({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex items-center justify-center gap-3", className)}
    >
      <span className="h-px w-14 bg-gradient-to-l from-transparent to-line" />
      <Sprig className="h-5 w-5 rotate-90 opacity-60" />
      <HeartDoodle className="size-3 text-petal" size={12} />
      <Sprig className="h-5 w-5 -rotate-90 opacity-60" />
      <span className="h-px w-14 bg-gradient-to-r from-transparent to-line" />
    </div>
  );
}

export function ArchBouquet({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 560"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* stems */}
      <g stroke="#9BA88F" strokeWidth="2" strokeLinecap="round">
        <path d="M206 540C200 450 194 380 178 300C168 250 150 215 128 188" />
        <path d="M206 540C214 445 228 370 262 292C280 250 296 220 312 198" />
        <path d="M206 540C208 460 208 390 208 320C208 270 210 230 214 190" />
        <path d="M206 540C196 470 180 410 150 350" strokeOpacity=".8" />
        <path d="M206 540C222 470 246 414 278 360" strokeOpacity=".8" />
        <path d="M206 540C206 480 200 430 186 380" strokeOpacity=".55" />
      </g>

      {/* leaves */}
      <g fill="#B9C1AC" fillOpacity=".5">
        <path d="M174 380C145 356 112 356 88 374C112 400 148 402 174 380Z" />
        <path d="M188 420C160 402 130 406 110 426C134 448 166 444 188 420Z" />
        <path d="M238 388C264 360 298 356 324 372C304 400 268 406 238 388Z" />
        <path d="M228 444C256 420 288 420 310 438C288 462 254 464 228 444Z" />
        <path d="M196 330C170 310 142 312 122 330C146 350 176 348 196 330Z" />
        <path d="M226 330C250 308 280 308 300 326C278 348 248 350 226 330Z" />
        <path d="M184 260C162 242 136 244 118 262C140 280 168 278 184 260Z" />
        <path d="M244 268C266 246 294 246 314 264C292 286 264 288 244 268Z" />
        <path d="M130 300C108 288 84 292 68 308C88 324 112 320 130 300Z" />
        <path d="M310 292C332 276 356 280 370 296C350 314 326 312 310 292Z" />
      </g>
      <g fill="#A7B198" fillOpacity=".35">
        <path d="M166 480C140 466 114 472 100 490C122 508 150 502 166 480Z" />
        <path d="M248 480C274 462 302 466 318 484C296 506 268 502 248 480Z" />
      </g>

      {/* tulip left */}
      <g transform="translate(104 118)">
        <path
          d="M22 66C6 46 6 18 22 0C34 14 38 30 34 44C42 30 52 20 66 16C72 38 62 58 48 70C38 78 28 76 22 66Z"
          fill="#D9A3AA"
          stroke="#C48A93"
          strokeWidth="1"
        />
        <path
          d="M34 48C30 34 34 20 44 10C50 26 48 40 38 50Z"
          fill="#E7BEC2"
          fillOpacity=".8"
        />
        <path d="M30 70C32 82 30 92 24 100" stroke="#9BA88F" strokeWidth="1.4" />
      </g>

      {/* large rose right */}
      <g transform="translate(266 112)">
        <circle cx="54" cy="54" r="52" fill="#CE9CA2" fillOpacity=".2" />
        <path
          d="M54 8C38 2 16 12 10 32C4 52 16 72 34 76C24 88 26 108 40 118C54 128 74 124 82 110C92 118 108 116 118 104C130 88 124 66 108 58C120 46 118 26 104 16C88 4 68 10 60 22C60 16 58 11 54 8Z"
          fill="#C48A93"
          fillOpacity=".88"
        />
        <path
          d="M54 30C44 24 30 30 28 42C26 54 36 62 46 60C40 68 42 80 50 86C60 94 74 90 78 80C84 86 94 84 100 76C106 66 101 54 92 52C98 46 97 35 90 30C82 24 70 28 68 38C66 34 60 30 54 30Z"
          fill="#D6A9AE"
          fillOpacity=".95"
        />
        <path
          d="M54 48C48 44 40 47 39 54C38 61 44 66 50 65C48 71 51 78 57 81C64 84 72 80 74 74C78 78 85 77 88 72C92 65 88 58 82 56C86 52 85 45 81 42C76 38 69 41 68 47C66 45 60 46 54 48Z"
          fill="#DFB8BC"
        />
        <circle cx="62" cy="61" r="7" fill="#B97F88" fillOpacity=".75" />
      </g>

      {/* daisy top center */}
      <g transform="translate(184 88)">
        {Array.from({ length: 9 }).map((_, index) => (
          <ellipse
            key={index}
            cx="30"
            cy="4"
            rx="6.5"
            ry="17"
            fill="#F1E1D4"
            stroke="#DFCBBE"
            strokeWidth=".6"
            transform={`rotate(${index * 40} 30 30)`}
          />
        ))}
        <circle cx="30" cy="30" r="8" fill="#C3A47E" />
      </g>

      {/* smaller buds */}
      <g transform="translate(130 258)">
        <ellipse cx="10" cy="10" rx="10" ry="7" fill="#D9A3AA" transform="rotate(-28 10 10)" />
        <ellipse cx="18" cy="14" rx="10" ry="7" fill="#E3BCC0" transform="rotate(24 18 14)" />
        <path d="M10 18C10 30 8 38 4 46" stroke="#9BA88F" strokeWidth="1.2" />
      </g>
      <g transform="translate(298 270)">
        <ellipse cx="10" cy="10" rx="9" ry="6" fill="#D9A3AA" transform="rotate(30 10 10)" />
        <ellipse cx="18" cy="13" rx="9" ry="6" fill="#E3BCC0" transform="rotate(-24 18 13)" />
        <path d="M14 18C14 28 16 36 20 44" stroke="#9BA88F" strokeWidth="1.2" />
      </g>

      {/* tiny stars */}
      <g fill="#C3A47E" fillOpacity=".55">
        <circle cx="160" cy="444" r="2" />
        <circle cx="252" cy="450" r="1.6" />
        <circle cx="330" cy="410" r="1.8" />
        <circle cx="92" cy="360" r="1.5" />
        <circle cx="350" cy="340" r="2" />
      </g>
    </svg>
  );
}

export function FlowerGiftArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 380"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <ellipse cx="160" cy="352" rx="76" ry="10" fill="#8D6E73" fillOpacity=".08" />
      <path
        d="M160 348C159 292 154 248 144 210"
        stroke="#8FA184"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M151 282C132 262 106 256 86 266C104 288 130 292 151 282Z"
        fill="#AEB9A0"
        fillOpacity=".6"
      />
      <path
        d="M148 252C166 232 192 226 210 236C194 258 168 262 148 252Z"
        fill="#9FAC90"
        fillOpacity=".55"
      />
      <g transform="translate(80 54)">
        <path
          d="M80 142C45 118 28 78 40 44C50 16 72 0 94 0C108 18 112 38 104 58C120 32 146 20 168 30C184 56 176 92 152 114C134 130 106 140 80 142Z"
          fill="#D9A3AA"
          stroke="#C48A93"
          strokeWidth="1.2"
        />
        <path
          d="M82 120C58 100 52 70 66 48C78 30 96 24 108 28C110 48 102 68 88 80C102 68 122 66 138 76C142 98 130 118 112 126C102 132 90 128 82 120Z"
          fill="#E7BEC2"
          fillOpacity=".9"
        />
        <path
          d="M88 100C74 90 70 72 78 60C90 44 110 52 108 66C120 64 128 74 124 84C118 96 102 98 94 90C94 94 92 98 88 100Z"
          fill="#F0D2D5"
        />
        <path
          d="M80 142C80 150 82 156 86 162"
          stroke="#8FA184"
          strokeWidth="1.4"
        />
      </g>
      <g transform="translate(196 96)">
        <path
          d="M28 66C12 50 10 26 22 8C38 16 48 34 48 52C58 38 74 32 90 36C92 56 80 74 62 82C48 88 36 80 28 66Z"
          fill="#E3BCC0"
          stroke="#CF9BA3"
          strokeWidth="1"
        />
        <path
          d="M36 54C28 42 30 28 40 18C48 32 48 46 40 56C46 52 54 52 60 56C62 66 56 74 46 76C40 70 36 62 36 54Z"
          fill="#F0D2D5"
        />
      </g>
      <g fill="#C3A47E" fillOpacity=".55">
        <circle cx="84" cy="228" r="2.2" />
        <circle cx="232" cy="206" r="1.8" />
        <circle cx="248" cy="266" r="2" />
        <circle cx="60" cy="176" r="1.6" />
      </g>
    </svg>
  );
}
